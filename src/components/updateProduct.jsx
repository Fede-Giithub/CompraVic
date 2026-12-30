import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import { URLBACKEND } from "../constants"

const UpdateProduct = ({ product, onClose, onUpdate }) => {

  if (!product) return null

  const [loader, setLoader] = useState(false)

  const [formData, setFormData] = useState({
    name: product.name || "",
    description: product.description || "",
    stock: Number(product.stock) || 0,
    price: Number(product.price) || 0,
    category: product.category || "",
    img: null
  })

  const { token } = useAuth()

  const handleChange = (e) => {
    const { name, value, files } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: name === "img"
        ? files?.[0] || null
        : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setLoader(true)

      const data = new FormData()

      data.append("name", formData.name)
      data.append("description", formData.description)
      data.append("price", String(Number(formData.price)))
      data.append("stock", String(Number(formData.stock)))
      data.append("category", formData.category)

      if (formData.img) {
        data.append("img", formData.img)
      }

      const response = await fetch(
        `${URLBACKEND}/products/${product._id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: data
        }
      )

      const responseData = await response.json()

      if (!response.ok) {
        console.log(responseData)
        alert(responseData.error || "Error al actualizar producto")
        return
      }

      onUpdate()
      onClose()

    } catch (error) {
      console.log(error)
      alert("Error al actualizar el producto")
    } finally {
      setLoader(false)
    }
  }

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{
        backgroundColor: "rgba(0,0,0,0.55)",
        backdropFilter: "blur(3px)"
      }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div
          className="modal-content"
          style={{
            borderRadius: "16px",
            border: "1px solid #b7e4c7",
            overflow: "hidden"
          }}
        >

          {/* Header */}
          <div
            className="modal-header"
            style={{
              backgroundColor: "#2d6a4f",
              borderBottom: "none",
              padding: "1rem 1.25rem"
            }}
          >
            <h5
              className="modal-title"
              style={{
                color: "#ffffff",
                fontWeight: 600,
                margin: 0
              }}
            >
              Editar producto
            </h5>

            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
            ></button>
          </div>

          <form onSubmit={handleSubmit}>

            {/* Body */}
            <div
              className="modal-body d-flex flex-column gap-3"
              style={{
                backgroundColor: "#f9fdf9",
                padding: "1.25rem"
              }}
            >

              <input
                className="form-control"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="Nombre"
                style={inputStyle}
              />

              <textarea
                className="form-control"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Descripción"
                rows={3}
                style={{
                  ...inputStyle,
                  resize: "none"
                }}
              />

              <input
                className="form-control"
                name="price"
                type="number"
                value={formData.price}
                onChange={handleChange}
                placeholder="Precio"
                style={inputStyle}
              />

              <input
                className="form-control"
                name="stock"
                type="number"
                value={formData.stock}
                onChange={handleChange}
                placeholder="Stock"
                style={inputStyle}
              />

              <input
                className="form-control"
                name="category"
                type="text"
                value={formData.category}
                onChange={handleChange}
                placeholder="Categoría"
                style={inputStyle}
              />

              {/* Imagen actual */}
              {product.image && (
                <div>
                  <p
                    style={{
                      marginBottom: "0.45rem",
                      fontSize: "0.85rem",
                      color: "#2d6a4f",
                      fontWeight: 500
                    }}
                  >
                    Imagen actual
                  </p>

                  <img
                    src={
                      product.image?.startsWith("http")
                        ? product.image
                        : `${URLBACKEND}/uploads/${product.image}`
                    }
                    alt={product.name}
                    style={{
                      width: "100%",
                      height: "200px",
                      objectFit: "cover",
                      borderRadius: "12px",
                      border: "1px solid #b7e4c7"
                    }}
                  />
                </div>
              )}

              {/* Nueva imagen */}
              <div>
                <label
                  style={{
                    fontSize: "0.85rem",
                    color: "#2d6a4f",
                    fontWeight: 500,
                    marginBottom: "0.35rem",
                    display: "block"
                  }}
                >
                  Nueva imagen
                </label>

                <input
                  className="form-control"
                  type="file"
                  name="img"
                  accept="image/*"
                  onChange={handleChange}
                  style={inputStyle}
                />
              </div>

              {/* Preview */}
              {formData.img && (
                <div>
                  <p
                    style={{
                      marginBottom: "0.45rem",
                      fontSize: "0.85rem",
                      color: "#2d6a4f",
                      fontWeight: 500
                    }}
                  >
                    Preview
                  </p>

                  <img
                    src={URL.createObjectURL(formData.img)}
                    alt="preview"
                    style={{
                      width: "100%",
                      height: "200px",
                      objectFit: "cover",
                      borderRadius: "12px",
                      border: "1px solid #b7e4c7"
                    }}
                  />
                </div>
              )}

            </div>

            {/* Footer */}
            <div
              className="modal-footer"
              style={{
                borderTop: "1px solid #d8f3dc",
                backgroundColor: "#ffffff"
              }}
            >

              <button
                type="button"
                className="btn"
                onClick={onClose}
                style={{
                  backgroundColor: "#ffffff",
                  color: "#2d6a4f",
                  border: "1.5px solid #2d6a4f",
                  borderRadius: "8px",
                  fontWeight: 500,
                  padding: "0.45rem 1rem"
                }}
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={loader}
                className="btn"
                style={{
                  backgroundColor: "#2d6a4f",
                  color: "#ffffff",
                  borderRadius: "8px",
                  fontWeight: 500,
                  padding: "0.45rem 1rem",
                  border: "none"
                }}
              >
                {loader ? "Guardando..." : "Guardar cambios"}
              </button>

            </div>

          </form>

        </div>
      </div>
    </div>
  )
}

const inputStyle = {
  borderRadius: "10px",
  border: "1.5px solid #b7e4c7",
  padding: "0.6rem 0.85rem",
  fontSize: "0.92rem",
  color: "#1b4332",
  backgroundColor: "#ffffff",
  boxShadow: "none"
}

export default UpdateProduct