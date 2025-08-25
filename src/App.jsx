import { useState } from 'react'
import './App.css'

function App() {
  const [name, setName] = useState("")
  const [file, setFile] = useState(null)
  const [uploadedUser, setUploadedUser] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData()
    formData.append("name", name)
    if (file) formData.append("profilePic", file)

    try {
      const res = await fetch("http://localhost:4000/newupload", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()
      console.log("Response:", data)
      
      if (data.success) {
        setUploadedUser(data.user)
        // Reset form
        setName("")
        setFile(null)
        // Reset file input
        const fileInput = document.querySelector('input[type="file"]')
        if (fileInput) fileInput.value = ""
      }
    } catch (err) {
      console.error("Error:", err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="App">
      <h2>Upload User Info</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <input
            type="text"
            placeholder="Enter Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files[0])}
            required
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "Uploading..." : "Submit"}
        </button>
      </form>

      {/* Display uploaded user info */}
      {uploadedUser && (
        <div className="uploaded-user">
          <h3>Upload Successful!</h3>
          <div className="user-info">
            <p><strong>Name:</strong> {uploadedUser.name}</p>
            <div className="profile-image">
              <p><strong>Profile Picture:</strong></p>
              <img 
                src={uploadedUser.profile} 
                alt={`${uploadedUser.name}'s profile`}
                style={{
                  maxWidth: '300px',
                  maxHeight: '300px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  border: '2px solid #ddd'
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
