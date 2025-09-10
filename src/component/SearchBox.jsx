import { useState, useRef, useEffect } from "react"
import { Search, X, Loader } from "lucide-react"
import "./SearchBox.css"

const SearchBox = () => {
  const [searchTerm, setSearchTerm] = useState("")
  const [showResults, setShowResults] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [apiResults, setApiResults] = useState([])
  const [isClosing, setIsClosing] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    if (searchTerm.trim()) {
      const timeoutId = setTimeout(async () => {
        setIsLoading(true)
        try {
          const response = await fetch(`https://jsonplaceholder.typicode.com/users`)
          const users = await response.json()

          const filteredUsers = users.filter(
            (user) =>
              user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
              user.company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              user.username.toLowerCase().includes(searchTerm.toLowerCase()),
          )

          const postsResponse = await fetch(`https://jsonplaceholder.typicode.com/posts`)
          const posts = await postsResponse.json()

          const filteredPosts = posts
            .filter(
              (post) =>
                post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                post.body.toLowerCase().includes(searchTerm.toLowerCase()),
            )
            .slice(0, 5)

          const combinedResults = [
            ...filteredUsers.map((user) => ({
              id: `user-${user.id}`,
              title: user.name,
              description: user.email,
              category: user.company.name,
              type: "user",
            })),
            ...filteredPosts.map((post) => ({
              id: `post-${post.id}`,
              title: post.title,
              description: post.body.substring(0, 100) + "...",
              category: "Post",
              type: "post",
            })),
          ]

          setApiResults(combinedResults)
        } catch (error) {
          console.error("Search API error:", error)
          setApiResults([])
        } finally {
          setIsLoading(false)
        }
      }, 300)

      return () => clearTimeout(timeoutId)
    } else {
      setApiResults([])
      setIsLoading(false)
    }
  }, [searchTerm])

  const handleFocus = () => {
    if (searchTerm.trim()) {
      setShowResults(true)
    }
  }

  const handleBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      // Start closing animation
      setIsClosing(true)
      
      // Wait for animation to complete before hiding results
      setTimeout(() => {
        setShowResults(false)
        setIsClosing(false)
      }, 400)
    }
  }

  const clearSearch = () => {
    // Start closing animation
    setIsClosing(true)
    
    // Wait for animation to complete before clearing
    setTimeout(() => {
      setSearchTerm("")
      setShowResults(false)
      setIsClosing(false)
    }, 400)
    
    inputRef.current?.blur()
  }

  const highlightText = (text, searchTerm) => {
    if (!searchTerm.trim()) return text

    const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi")
    const parts = text.split(regex)

    return parts.map((part, index) =>
      regex.test(part) ? (
        <mark key={index} className="highlight">
          {part}
        </mark>
      ) : (
        part
      ),
    )
  }

  const displayResults = searchTerm.trim() ? apiResults : []

  return (
    <div className="search-container" onBlur={handleBlur} tabIndex={-1}>
      <div className="search-box expanded">
        <div className="search-input-container">
          {isLoading ? (
            <Loader className="search-icon loading" size={20} />
          ) : (
            <Search className="search-icon" size={20} />
          )}
          <input
            ref={inputRef}
            type="text"
            placeholder="Search users, posts..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              if (e.target.value.trim()) {
                setShowResults(true)
                setIsClosing(false)
              } else {
                setIsClosing(true)
                setTimeout(() => {
                  setShowResults(false)
                  setIsClosing(false)
                }, 300)
              }
            }}
            onFocus={handleFocus}
            className="search-input"
          />
          {searchTerm && (
            <button onClick={clearSearch} className="clear-button">
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {(showResults || isClosing) && (
        <div className={`search-results fixed-height ${isClosing ? "closing" : "visible"}`}>
          <div className="results">
            <div className="results-header">
              <span>{isLoading ? "Searching..." : `${displayResults.length} results for "${searchTerm}"`}</span>
            </div>
            <div className="results-content">
              {isLoading ? (
                <div className="loading-state">
                  <Loader className="loading-spinner" size={24} />
                  <span>Searching...</span>
                </div>
              ) : displayResults.length > 0 ? (
                displayResults.map((result) => (
                  <div key={result.id} className="result-item">
                    <div className="result-content">
                      <h3>{highlightText(result.title, searchTerm)}</h3>
                      <p>{highlightText(result.description, searchTerm)}</p>
                      <span className="category">{highlightText(result.category, searchTerm)}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-results">
                  <span>No results found for "{searchTerm}"</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SearchBox