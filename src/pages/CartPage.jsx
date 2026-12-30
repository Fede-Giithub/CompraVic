import { useState } from "react"
import Layout from "../components/Layout"
import { useCart } from "../context/CartContext"
import { useAuth } from "../context/AuthContext"
import { URLBACKEND } from "../constants"
import { useNavigate } from "react-router-dom"

const CartPage = () => {

  const { cart, removeFromCart, updateQuantity } = useCart()
  const { user, token } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)

  const total = cart.reduce(
    (acc, product) => acc + (product.price * product.quantity),
    0
  )

  const handleCheckout = async () => {

    if (user.role == "user") {
      return
    }

    setLoading(true)

    try {

      const response = await fetch(`${URLBACKEND}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          products: cart.map(p => ({
            productId: p._id,
            quantity: p.quantity
          }))
        })
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.error || "Error al procesar la compra")
        return
      }

      alert("✅ Compra realizada con éxito!")

      cart.forEach(p => removeFromCart(p._id))

      navigate("/")

    } catch (error) {

      console.error(error)
      alert("Error al procesar la compra")

    } finally {
      setLoading(false)
    }
  }

  if (cart.length === 0) {
    return (
      <Layout>

        <div style={{
          minHeight: "calc(100vh - 56px)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "1rem"
        }}>

          <div style={{
            width: "100%",
            maxWidth: "500px",
            backgroundColor: "#ffffff",
            border: "1px solid #b7e4c7",
            borderRadius: "12px",
            padding: "2rem",
            textAlign: "center"
          }}>

            <div style={{
              backgroundColor: "#2d6a4f",
              borderRadius: "8px",
              padding: "1rem",
              marginBottom: "1.5rem"
            }}>
              <h1 style={{
                margin: 0,
                color: "#ffffff",
                fontSize: "1.3rem"
              }}>
                Carrito de Compras
              </h1>
            </div>

            <p style={{
              color: "#555",
              marginBottom: "1.5rem"
            }}>
              Tu carrito está vacío.
            </p>

            <button
              onClick={() => navigate("/")}
              style={{
                backgroundColor: "#2d6a4f",
                color: "#ffffff",
                border: "none",
                padding: "0.7rem 1.2rem",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: 500
              }}
            >
              Ver Productos
            </button>

          </div>

        </div>

      </Layout>
    )
  }

  return (
    <Layout>

      <div style={{
        padding: "2rem 1rem",
        display: "flex",
        justifyContent: "center"
      }}>

        <div style={{
          width: "100%",
          maxWidth: "1100px",
          backgroundColor: "#ffffff",
          border: "1px solid #b7e4c7",
          borderRadius: "12px",
          padding: "2rem"
        }}>

          {/* Header */}
          <div style={{
            backgroundColor: "#2d6a4f",
            borderRadius: "8px",
            padding: "1rem 1.25rem",
            marginBottom: "2rem",
          }}>
            <h1 style={{
              margin: 0,
              color: "#ffffff",
              fontSize: "1.4rem",
              fontWeight: 600
            }}>
              Carrito de Compras
            </h1>
          </div>

          {/* Tabla */}
          <div style={{ overflowX: "auto" }}>

            <table style={{
              width: "100%",
              borderCollapse: "collapse"
            }}>

              <thead>

                <tr style={{
                  backgroundColor: "#f0f7f0",
                  color: "#2d6a4f"
                }}>

                  <th style={thStyle}>Producto</th>
                  <th style={thStyle}>Precio</th>
                  <th style={thStyle}>Cantidad</th>
                  <th style={thStyle}>Subtotal</th>
                  <th style={thStyle}>Acciones</th>

                </tr>

              </thead>

              <tbody>

                {cart.map((product) => (

                  <tr
                    key={product._id}
                    style={{
                      borderBottom: "1px solid #e0e0e0"
                    }}
                  >

                    <td style={tdStyle}>

                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1rem"
                      }}>

                        {product.img && (
                          <img
                            src={
  product.image?.startsWith("http")
    ? product.image
    : `${URLBACKEND}/uploads/${product.image}`
}
                            alt={product.name}
                            style={{
                              width: "65px",
                              height: "65px",
                              objectFit: "cover",
                              borderRadius: "10px",
                              border: "1px solid #d8f3dc"
                            }}
                          />
                        )}

                        <span style={{
                          fontWeight: 500,
                          color: "#1b4332"
                        }}>
                          {product.name}
                        </span>

                      </div>

                    </td>

                    <td style={tdStyle}>
                      ${product.price}
                    </td>

                    <td style={tdStyle}>

                      <input
                        type="number"
                        min="1"
                        max={product.stock}
                        value={product.quantity}
                        onChange={(e) =>
                          updateQuantity(
                            product._id,
                            parseInt(e.target.value)
                          )
                        }
                        style={{
                          width: "70px",
                          padding: "0.45rem",
                          borderRadius: "8px",
                          border: "1.5px solid #b7e4c7",
                          backgroundColor: "#f9fdf9",
                          color: "#1b4332",
                          outline: "none"
                        }}
                      />

                    </td>

                    <td style={tdStyle}>
                      ${product.price * product.quantity}
                    </td>

                    <td style={tdStyle}>

                      <button
                        onClick={() => removeFromCart(product._id)}
                        style={{
                          backgroundColor: "#c1121f",
                          color: "#ffffff",
                          border: "none",
                          padding: "0.55rem 0.9rem",
                          borderRadius: "8px",
                          cursor: "pointer",
                          fontWeight: 500
                        }}
                      >
                        Eliminar
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          {/* Summary */}
          <div style={{
            marginTop: "2rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem"
          }}>

            <h2 style={{
              margin: 0,
              color: "#1b4332"
            }}>
              Total: ${total}
            </h2>

            <button
              onClick={handleCheckout}
              disabled={loading}
              style={{
                backgroundColor: "#2d6a4f",
                color: "#ffffff",
                border: "none",
                padding: "0.8rem 1.5rem",
                borderRadius: "8px",
                fontWeight: 600,
                fontSize: "0.95rem",
                cursor: "pointer"
              }}
            >
              {loading ? "Procesando..." : "Finalizar Compra"}
            </button>

          </div>

        </div>

      </div>

    </Layout>
  )
}

const thStyle = {
  padding: "1rem",
  textAlign: "left",
  fontSize: "0.95rem",
  fontWeight: 600
}

const tdStyle = {
  padding: "1rem",
  color: "#333"
}

export default CartPage