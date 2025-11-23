const API_URL = "https://www.themealdb.com/api/json/v1/1"


const sections = document.querySelectorAll(".section")
const navLinks = document.querySelectorAll(".nav-link")
const sidebar = document.querySelector(".sidebar")
const contactForm = document.getElementById("contactForm")
const submitBtn = document.getElementById("submitBtn")
const formInputs = ["name", "email", "phone", "age", "message"]
const mealModal = document.getElementById("mealModal")

let currentLanguage = "en"


document.addEventListener("DOMContentLoaded", () => {
  setupEventListeners()
  loadAllMeals()
  loadCategories()
  loadAreas()
  loadIngredients()
})


function toggleSidebar() {
  sidebar.classList.toggle("expanded")
}

// Switch Language
function switchLanguage(lang) {
  currentLanguage = lang
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.remove("active")
    if (btn.textContent === lang.toUpperCase()) {
      btn.classList.add("active")
    }
  })
}

function showSection(sectionId, e) {
  if (e) e.preventDefault()

  // Hide all sections
  sections.forEach((section) => {
    section.style.display = "none"
    section.classList.remove("active")
  })

 
  const section = document.getElementById(sectionId)
  section.style.display = "block"
  section.classList.add("active")

  // Update nav links
  navLinks.forEach((link) => link.classList.remove("active"))
  event.target.closest("a").classList.add("active")

  // Close sidebar on mobile
  if (window.innerWidth <= 768) {
    sidebar.classList.remove("expanded")
  }
}


async function loadAllMeals() {
  try {
    const response = await fetch(`${API_URL}/search.php?s=`)
    const data = await response.json()
    const meals = data.meals ? data.meals.slice(0, 12) : []
    displayMealsGrid(meals, "homeGrid")
  } catch (error) {
    console.error("Error loading meals:", error)
  }
}


async function searchByName() {
  const query = document.getElementById("searchByName").value.trim()
  if (!query) {
    alert("Please enter a meal name")
    return
  }

  try {
    const response = await fetch(`${API_URL}/search.php?s=${query}`)
    const data = await response.json()
    const meals = data.meals || []
    displayMealsGrid(meals.slice(0, 20), "searchResults")
  } catch (error) {
    console.error("Error:", error)
    alert("Error fetching meals")
  }
}

async function searchByLetter() {
  const letter = document.getElementById("searchByLetter").value.trim()
  if (!letter) {
    alert("Please enter a letter")
    return
  }

  try {
    const response = await fetch(`${API_URL}/search.php?f=${letter}`)
    const data = await response.json()
    const meals = data.meals || []
    displayMealsGrid(meals.slice(0, 20), "searchResults")
  } catch (error) {
    console.error("Error:", error)
    alert("Error fetching meals")
  }
}


async function loadCategories() {
  try {
    const response = await fetch(`${API_URL}/list.php?c=list`)
    const data = await response.json()

    const container = document.getElementById("categoriesButtons")
    container.innerHTML = ""

    data.meals.forEach((category) => {
      const btn = document.createElement("button")
      btn.className = "filter-btn"
      btn.textContent = category.strCategory
      btn.onclick = () => filterByCategory(category.strCategory)
      container.appendChild(btn)
    })
  } catch (error) {
    console.error("Error loading categories:", error)
  }
}

async function filterByCategory(category) {
  try {
    const response = await fetch(`${API_URL}/filter.php?c=${category}`)
    const data = await response.json()
    displayMealsGrid(data.meals ? data.meals.slice(0, 20) : [], "categoriesMeals")
  } catch (error) {
    console.error("Error:", error)
  }
}


async function loadAreas() {
  try {
    const response = await fetch(`${API_URL}/list.php?a=list`)
    const data = await response.json()

    const container = document.getElementById("areaButtons")
    container.innerHTML = ""

    data.meals.forEach((area) => {
      const btn = document.createElement("button")
      btn.className = "filter-btn"
      btn.textContent = area.strArea
      btn.onclick = () => filterByArea(area.strArea)
      container.appendChild(btn)
    })
  } catch (error) {
    console.error("Error loading areas:", error)
  }
}

async function filterByArea(area) {
  try {
    const response = await fetch(`${API_URL}/filter.php?a=${area}`)
    const data = await response.json()
    displayMealsGrid(data.meals ? data.meals.slice(0, 20) : [], "areaMeals")
  } catch (error) {
    console.error("Error:", error)
  }
}


async function loadIngredients() {
  try {
    const response = await fetch(`${API_URL}/list.php?i=list`)
    const data = await response.json()

    const container = document.getElementById("ingredientsButtons")
    container.innerHTML = ""

    data.meals.slice(0, 20).forEach((ingredient) => {
      const btn = document.createElement("button")
      btn.className = "filter-btn"
      btn.textContent = ingredient.strIngredient
      btn.onclick = () => filterByIngredient(ingredient.strIngredient)
      container.appendChild(btn)
    })
  } catch (error) {
    console.error("Error loading ingredients:", error)
  }
}

async function filterByIngredient(ingredient) {
  try {
    const response = await fetch(`${API_URL}/filter.php?i=${ingredient}`)
    const data = await response.json()
    displayMealsGrid(data.meals ? data.meals.slice(0, 20) : [], "ingredientsMeals")
  } catch (error) {
    console.error("Error:", error)
  }
}


function displayMealsGrid(meals, containerId) {
  const container = document.getElementById(containerId)
  container.innerHTML = ""

  if (meals.length === 0) {
    container.innerHTML =
      '<p style="grid-column: 1/-1; text-align: center; padding: 30px; color: #b0b0b0;">No meals found</p>'
    return
  }

  meals.forEach((meal) => {
    const card = document.createElement("div")
    card.className = "meal-card"
    card.innerHTML = `
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
      <div class="meal-card-overlay">
        <div class="meal-name">${meal.strMeal}</div>
        <button class="view-details-btn" onclick="showMealDetail('${meal.idMeal}')">
          View Details
        </button>
      </div>
    `
    container.appendChild(card)
  })
}


async function showMealDetail(mealId) {
  try {
    const response = await fetch(`${API_URL}/lookup.php?i=${mealId}`)
    const data = await response.json()
    const meal = data.meals[0]

    let ingredients = ""
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`]
      const measure = meal[`strMeasure${i}`]
      if (ingredient && ingredient.trim()) {
        ingredients += `<li>${measure} ${ingredient}</li>`
      }
    }

    const body = document.getElementById("mealModalBody")
    body.innerHTML = `
      <div class="meal-detail">
        <div class="meal-detail-image">
          <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
        </div>
        <div class="meal-detail-info">
          <h2>${meal.strMeal}</h2>
          <p><strong>Category:</strong> ${meal.strCategory}</p>
          <p><strong>Area:</strong> ${meal.strArea}</p>
          ${meal.strTags ? `<p><strong>Tags:</strong> ${meal.strTags}</p>` : ""}
          
          <h4 style="color: #d89d5c; margin-top: 20px; margin-bottom: 10px;">Ingredients</h4>
          <ul class="ingredients-list">
            ${ingredients}
          </ul>
          
          <h4 style="color: #d89d5c; margin-top: 20px; margin-bottom: 10px;">Instructions</h4>
          <p>${meal.strInstructions}</p>
          
          <div class="meal-links">
            ${meal.strSource ? `<a href="${meal.strSource}" target="_blank" class="meal-link-btn"><i class="fas fa-link"></i> Recipe</a>` : ""}
            ${meal.strYoutube ? `<a href="${meal.strYoutube}" target="_blank" class="meal-link-btn"><i class="fab fa-youtube"></i> Video</a>` : ""}
          </div>
        </div>
      </div>
    `

    mealModal.classList.add("show")
  } catch (error) {
    console.error("Error:", error)
    alert("Error fetching meal details")
  }
}

function closeMealModal() {
  mealModal.classList.remove("show")
}

mealModal.addEventListener("click", (e) => {
  if (e.target === mealModal) {
    closeMealModal()
  }
})


function setupEventListeners() {
  formInputs.forEach((fieldId) => {
    const field = document.getElementById(fieldId)
    field.addEventListener("input", validateForm)
    field.addEventListener("blur", () => validateField(fieldId))
  })

  contactForm.addEventListener("submit", submitContactForm)
}

function validateField(fieldId) {
  const field = document.getElementById(fieldId)
  const errorElement = document.getElementById(`${fieldId}Error`)
  let isValid = true
  let errorMessage = ""

  switch (fieldId) {
    case "name":
      isValid = field.value.length >= 3
      errorMessage = "Name must be at least 3 characters"
      break
    case "email":
      isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)
      errorMessage = "Please enter a valid email"
      break
    case "phone":
      isValid = /\d{10,}/.test(field.value.replace(/\D/g, ""))
      errorMessage = "Phone must have at least 10 digits"
      break
    case "age":
      isValid = Number.parseInt(field.value) >= 10 && Number.parseInt(field.value) <= 150
      errorMessage = "Age must be between 10 and 150"
      break
    case "message":
      isValid = field.value.length >= 10
      errorMessage = "Message must be at least 10 characters"
      break
  }

  if (!isValid && field.value) {
    errorElement.textContent = errorMessage
    field.classList.add("invalid")
  } else {
    errorElement.textContent = ""
    field.classList.remove("invalid")
  }

  return isValid
}

function validateForm() {
  let allValid = true

  formInputs.forEach((fieldId) => {
    const field = document.getElementById(fieldId)
    if (!field.value) {
      allValid = false
      return
    }

    const errorElement = document.getElementById(`${fieldId}Error`)
    if (errorElement.textContent) {
      allValid = false
    }
  })

  submitBtn.disabled = !allValid
}

function submitContactForm(e) {
  e.preventDefault()

  formInputs.forEach((fieldId) => {
    validateField(fieldId)
  })

  const allFieldsValid = formInputs.every((fieldId) => {
    const field = document.getElementById(fieldId)
    const errorElement = document.getElementById(`${fieldId}Error`)
    return field.value && !errorElement.textContent
  })

  if (allFieldsValid) {
    alert("Form submitted successfully!")
    contactForm.reset()
    submitBtn.disabled = true
    validateForm()
  }
}
