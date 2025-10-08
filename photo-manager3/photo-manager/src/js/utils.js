export class Utils {
  // File handling utilities
  static isImageFile(file) {
    const imageTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/bmp',
      'image/tiff'
    ]

    return imageTypes.includes(file.type) || /\.(jpg|jpeg|png|gif|webp|bmp|tiff)$/i.test(file.name)
  }

  static formatFileSize(bytes) {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  static formatDate(dateString) {
    if (!dateString) return 'Unknown date'
    const date = new Date(dateString)
    return date.toLocaleDateString()
  }

  static formatDateTime(dateString) {
    if (!dateString) return 'Unknown date'
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  // String utilities
  static truncate(str, maxLength) {
    if (str.length <= maxLength) return str
    return str.slice(0, maxLength - 3) + '...'
  }

  static slugify(str) {
    return str
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  }

  static generateId() {
    return Math.random().toString(36).substr(2, 9)
  }

  // Array utilities
  static chunk(array, size) {
    const chunks = []
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size))
    }
    return chunks
  }

  static unique(array) {
    return [...new Set(array)]
  }

  static groupBy(array, key) {
    return array.reduce((groups, item) => {
      const group = item[key]
      if (!groups[group]) {
        groups[group] = []
      }
      groups[group].push(item)
      return groups
    }, {})
  }

  static sortBy(array, key, direction = 'asc') {
    return array.sort((a, b) => {
      const aValue = a[key]
      const bValue = b[key]

      if (aValue < bValue) return direction === 'asc' ? -1 : 1
      if (aValue > bValue) return direction === 'asc' ? 1 : -1
      return 0
    })
  }

  // Date utilities
  static isValidDate(date) {
    return date instanceof Date && !isNaN(date)
  }

  static getMonthName(monthIndex) {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ]
    return months[monthIndex] || 'Unknown'
  }

  static getMonthShortName(monthIndex) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return months[monthIndex] || 'Unknown'
  }

  static getDateRange(startDate, endDate) {
    const dates = []
    const currentDate = new Date(startDate)

    while (currentDate <= endDate) {
      dates.push(new Date(currentDate))
      currentDate.setDate(currentDate.getDate() + 1)
    }

    return dates
  }

  // Image utilities
  static async getImageDimensions(file) {
    return new Promise((resolve) => {
      const img = new Image()
      img.onload = () => {
        resolve({ width: img.width, height: img.height })
      }
      img.onerror = () => {
        resolve({ width: 0, height: 0 })
      }
      img.src = URL.createObjectURL(file)
    })
  }

  static async generateThumbnail(file, maxSize = 200) {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()

      img.onload = () => {
        let { width, height } = img

        // Calculate thumbnail dimensions
        if (width > height) {
          if (width > maxSize) {
            height = (height * maxSize) / width
            width = maxSize
          }
        } else {
          if (height > maxSize) {
            width = (width * maxSize) / height
            height = maxSize
          }
        }

        canvas.width = width
        canvas.height = height

        // Draw thumbnail
        ctx.drawImage(img, 0, 0, width, height)

        // Convert to blob
        canvas.toBlob((blob) => {
          resolve(blob)
        }, 'image/jpeg', 0.8)
      }

      img.onerror = () => {
        resolve(null)
      }

      img.src = URL.createObjectURL(file)
    })
  }

  // EXIF utilities
  static extractEXIFDate(file) {
    // This is a simplified version - in a real implementation,
    // you would use a library like piexifjs
    return new Date(file.lastModified)
  }

  // Debounce utility
  static debounce(func, wait) {
    let timeout
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout)
        func(...args)
      }
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
    }
  }

  // Throttle utility
  static throttle(func, limit) {
    let inThrottle
    return function executedFunction(...args) {
      if (!inThrottle) {
        func(...args)
        inThrottle = true
        setTimeout(() => {
          inThrottle = false
        }, limit)
      }
    }
  }

  // Local storage utilities
  static saveToLocalStorage(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data))
    } catch (error) {
      console.error('Failed to save to local storage:', error)
    }
  }

  static loadFromLocalStorage(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch (error) {
      console.error('Failed to load from local storage:', error)
      return defaultValue
    }
  }

  static removeFromLocalStorage(key) {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error('Failed to remove from local storage:', error)
    }
  }

  // Validation utilities
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  static isValidUrl(url) {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  static isValidFilePath(path) {
    // Basic path validation
    return typeof path === 'string' && path.length > 0 && !path.includes('..')
  }

  // Performance utilities
  static async measureTime(func, ...args) {
    const start = performance.now()
    const result = await func(...args)
    const end = performance.now()
    return {
      result,
      duration: end - start
    }
  }

  static createPerformanceMark(name) {
    if (window.performance) {
      performance.mark(name)
    }
  }

  static getPerformanceMeasure(startMark, endMark, measureName) {
    if (window.performance) {
      try {
        performance.measure(measureName, startMark, endMark)
        const measures = performance.getEntriesByName(measureName)
        return measures[0]?.duration || 0
      } catch (error) {
        console.error('Performance measurement failed:', error)
        return 0
      }
    }
    return 0
  }

  // Error handling utilities
  static createError(message, code = null) {
    const error = new Error(message)
    error.code = code
    return error
  }

  static isNetworkError(error) {
    return error.message.includes('Network') ||
           error.message.includes('fetch') ||
           error.message.includes('timeout')
  }

  static async retry(func, maxRetries = 3, delay = 1000) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await func()
      } catch (error) {
        if (i === maxRetries - 1) {
          throw error
        }
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
  }

  // DOM utilities
  static createElement(tag, attributes = {}, children = []) {
    const element = document.createElement(tag)

    Object.entries(attributes).forEach(([key, value]) => {
      if (key === 'className') {
        element.className = value
      } else if (key === 'innerHTML') {
        element.innerHTML = value
      } else {
        element.setAttribute(key, value)
      }
    })

    children.forEach(child => {
      if (typeof child === 'string') {
        element.appendChild(document.createTextNode(child))
      } else {
        element.appendChild(child)
      }
    })

    return element
  }

  static addClass(element, className) {
    element.classList.add(className)
  }

  static removeClass(element, className) {
    element.classList.remove(className)
  }

  static hasClass(element, className) {
    return element.classList.contains(className)
  }

  static toggleClass(element, className) {
    element.classList.toggle(className)
  }
}