export class WebSocketManager {
  private ws: WebSocket | null = null
  private url: string
  private reconnectAttempts = 0
  private maxReconnectAttempts = 3
  private reconnectInterval = 3000
  private isConnecting = false
  private shouldConnect = true

  public onMessage: (data: string) => void = () => {}
  public onConnect: () => void = () => {}
  public onDisconnect: () => void = () => {}
  public onError: (error: Event) => void = () => {}

  constructor(url: string) {
    this.url = url
    // Don't auto-connect, wait for explicit connect call
  }

  public connect() {
    if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.CONNECTING)) {
      console.log("WebSocket connection already in progress")
      return
    }

    if (!this.shouldConnect) {
      console.log("WebSocket connection disabled")
      return
    }

    this.isConnecting = true

    try {
      console.log(`Attempting to connect to WebSocket: ${this.url}`)
      this.ws = new WebSocket(this.url)

      this.ws.onopen = () => {
        console.log("✅ WebSocket connected successfully")
        this.reconnectAttempts = 0
        this.isConnecting = false
        this.onConnect()
      }

      this.ws.onmessage = (event) => {
        try {
          this.onMessage(event.data)
        } catch (error) {
          console.error("Error processing WebSocket message:", error)
        }
      }

      this.ws.onclose = (event) => {
        console.log(`WebSocket disconnected: ${event.code} - ${event.reason}`)
        this.isConnecting = false
        this.onDisconnect()

        if (this.shouldConnect && event.code !== 1000) {
          // Only reconnect if it wasn't a normal closure
          this.handleReconnect()
        }
      }

      this.ws.onerror = (error) => {
        console.error("❌ WebSocket error:", error)
        this.isConnecting = false
        this.onError(error)

        // Don't attempt to reconnect on error, let the close event handle it
      }
    } catch (error) {
      console.error("Failed to create WebSocket connection:", error)
      this.isConnecting = false
      this.handleReconnect()
    }
  }

  private handleReconnect() {
    if (!this.shouldConnect) {
      return
    }

    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)

      setTimeout(() => {
        if (this.shouldConnect) {
          this.connect()
        }
      }, this.reconnectInterval)
    } else {
      console.error("Max reconnection attempts reached. WebSocket connection failed.")
      this.shouldConnect = false
    }
  }

  public send(data: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(data))
      } catch (error) {
        console.error("Error sending WebSocket message:", error)
      }
    } else {
      console.warn("WebSocket is not connected. Message not sent:", data)
    }
  }

  public disconnect() {
    console.log("Disconnecting WebSocket...")
    this.shouldConnect = false

    if (this.ws) {
      this.ws.close(1000, "Manual disconnect")
      this.ws = null
    }
  }

  public getReadyState(): number {
    return this.ws ? this.ws.readyState : WebSocket.CLOSED
  }

  public isConnected(): boolean {
    return this.ws ? this.ws.readyState === WebSocket.OPEN : false
  }
}
