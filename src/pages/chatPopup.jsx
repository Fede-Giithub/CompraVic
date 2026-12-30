import { useState } from "react"

const ChatPopup = () => {

  const [open, setOpen] = useState(false)

  const [messages, setMessages] = useState([
    {
      text: "Hola 👋 ¿En qué puedo ayudarte?",
      sender: "bot"
    }
  ])

  const [input, setInput] = useState("")

  const sendMessage = async () => {

    if (!input.trim()) return

    const userMessage = {
      text: input,
      sender: "user"
    }

    setMessages((prev) => [...prev, userMessage])

    const currentInput = input

    setInput("")

    try {

      const response = await fetch("http://localhost:3000/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: currentInput
        })
      })

      const data = await response.json()

      const botMessage = {
        text: data.reply,
        sender: "bot"
      }

      setMessages((prev) => [...prev, botMessage])

    } catch (error) {

      setMessages((prev) => [
        ...prev,
        {
          text: "Error conectando con la IA",
          sender: "bot"
        }
      ])

    }
  }

  return (
    <>

      {/* Botón flotante */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          width: "64px",
          height: "64px",
          borderRadius: "50%",
          border: "none",
          backgroundColor: "#2d6a4f",
          color: "#ffffff",
          fontSize: "1.6rem",
          cursor: "pointer",
          zIndex: 1000,
          boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
          transition: "0.2s"
        }}
      >
        💬
      </button>

      {/* Ventana chat */}
      {open && (
        <div
          style={{
            position: "fixed",
            bottom: "95px",
            right: "20px",
            width: "360px",
            height: "520px",
            backgroundColor: "#ffffff",
            border: "1px solid #b7e4c7",
            borderRadius: "16px",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            zIndex: 1000,
            boxShadow: "0 12px 30px rgba(0,0,0,0.15)"
          }}
        >

          {/* Header */}
          <div
            style={{
              backgroundColor: "#2d6a4f",
              padding: "1rem 1.2rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}
          >

            <div>
              <h3 style={{
                margin: 0,
                color: "#ffffff",
                fontSize: "1rem",
                fontWeight: 600
              }}>
                Asistente Virtual
              </h3>

              <p style={{
                margin: 0,
                marginTop: "0.2rem",
                color: "#d8f3dc",
                fontSize: "0.78rem"
              }}>
                Online
              </p>
            </div>

            <button
              onClick={() => setOpen(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "#ffffff",
                fontSize: "1.2rem",
                cursor: "pointer"
              }}
            >
              ✕
            </button>

          </div>

          {/* Mensajes */}
          <div
            style={{
              flex: 1,
              padding: "1rem",
              overflowY: "auto",
              backgroundColor: "#f8fbf8",
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem"
            }}
          >

            {messages.map((msg, index) => (

              <div
                key={index}
                style={{
                  display: "flex",
                  justifyContent:
                    msg.sender === "user"
                      ? "flex-end"
                      : "flex-start"
                }}
              >

                <div
                  style={{
                    maxWidth: "80%",
                    padding: "0.75rem 1rem",
                    borderRadius: "14px",
                    fontSize: "0.92rem",
                    lineHeight: "1.4",
                    backgroundColor:
                      msg.sender === "user"
                        ? "#2d6a4f"
                        : "#ffffff",
                    color:
                      msg.sender === "user"
                        ? "#ffffff"
                        : "#1b4332",
                    border:
                      msg.sender === "bot"
                        ? "1px solid #d8f3dc"
                        : "none",
                    boxShadow:
                      "0 2px 8px rgba(0,0,0,0.05)"
                  }}
                >
                  {msg.text}
                </div>

              </div>

            ))}

          </div>

          {/* Input */}
          <div
            style={{
              borderTop: "1px solid #d8f3dc",
              padding: "0.8rem",
              display: "flex",
              gap: "0.6rem",
              backgroundColor: "#ffffff"
            }}
          >

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribí un mensaje..."
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMessage()
                }
              }}
              style={{
                flex: 1,
                border: "1.5px solid #b7e4c7",
                borderRadius: "10px",
                padding: "0.75rem 1rem",
                outline: "none",
                backgroundColor: "#f9fdf9",
                color: "#1b4332",
                fontSize: "0.9rem"
              }}
            />

            <button
              onClick={sendMessage}
              style={{
                border: "none",
                backgroundColor: "#2d6a4f",
                color: "#ffffff",
                borderRadius: "10px",
                width: "50px",
                cursor: "pointer",
                fontSize: "1rem",
                fontWeight: 600
              }}
            >
              ➤
            </button>

          </div>

        </div>
      )}

    </>
  )
}

export default ChatPopup