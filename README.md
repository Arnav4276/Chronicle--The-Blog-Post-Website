<div align="center">
  <h1>🖋️ Chronicle</h1>
  <p><b>The Modern, Dynamic Blog Post Website</b></p>
  <p>Built with Python, Flask, and Tailwind CSS.</p>
</div>

<br>

## 📖 About The Project

**Chronicle** is a beautifully designed, modern blog platform created to showcase articles in a sleek and visually stunning environment. Featuring a deep dark mode with dynamic, animated gradient backgrounds, glassmorphism UI elements, and an elegant grid overlay, Chronicle offers an immersive reading experience.

The backend is powered by **Python** and **Flask**, utilizing **SQLite** to manage posts seamlessly. The application automatically initializes a set of sample posts if the database is empty, making it incredibly easy to get started!

## ✨ Key Features

- **🎨 Modern UI/UX:** Stunning dark theme with animated gradients and responsive design.
- **🔍 Search & Filter:** Easily search for posts or filter them by categories like Technology, Environment, Finance, and Culture.
- **✍️ Write Posts:** Create new blog posts directly from the browser with image URLs, categories, and rich summaries.
- **📱 Fully Responsive:** Built with Tailwind CSS to look perfect on any device, from mobile to desktop.
- **💾 Automatic Database Setup:** The SQLite database (`blog.db`) initializes automatically with 8 high-quality sample posts on the first run.
- **✉️ Contact Form Simulation:** A beautifully designed contact page that safely simulates message sending (perfect for GitHub demonstrations!).

## 🛠️ Built With

<div align="center">
  <img src="https://img.shields.io/badge/python-3670A0?style=for-the-badge&logo=python&logoColor=ffdd54" alt="Python" />
  <img src="https://img.shields.io/badge/flask-%23000.svg?style=for-the-badge&logo=flask&logoColor=white" alt="Flask" />
  <img src="https://img.shields.io/badge/sqlite-%2307405e.svg?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  <br>
  <img src="https://img.shields.io/badge/html5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/jinja-white.svg?style=for-the-badge&logo=jinja&logoColor=black" alt="Jinja" />
  <img src="https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
</div>

## 🚀 Getting Started

Follow these simple steps to get a local copy up and running.

### Prerequisites

You will need Python installed on your local machine. You can download it from [python.org](https://www.python.org/).

### Installation

1. **Clone the repository**

   ```sh
   git clone https://github.com/your-username/Chronicle--The-Blog-Post-Website.git
   cd Chronicle--The-Blog-Post-Website
   ```

2. **Install the required packages**

   The only major external dependency is Flask. You can install it via pip:

   ```sh
   pip install Flask
   ```

   *(Alternatively, if you use a virtual environment, activate it before running the install command).*

3. **Run the Application**

   ```sh
   python app.py
   ```

4. **View the Website**

   Open your web browser and navigate to:

   ```sh
   http://127.0.0.1:5000/
   ```

## 📂 Project Structure

```text
Chronicle--The-Blog-Post-Website/
│
├── app.py                # Main Flask application file and routes
├── blog.db               # SQLite database (auto-generated)
├── README.md             # Project documentation
└── templates/            # HTML templates (Jinja2)
    ├── about.html        # About page
    ├── base.html         # Base layout with Tailwind config and global styles
    ├── blog.html         # Blog listing and category filtering page
    ├── contact.html      # Contact simulation page
    ├── create.html       # Post creation form
    ├── index.html        # Homepage with featured posts and search
    └── post.html         # Individual post viewing page
```

## 📸 Sneak Peek

*The interface focuses on digital minimalism, user tranquility, and high-contrast typography, offering a frictionless experience for both readers and writers.*

---

<div align="center">
  <i>Designed and built for a fantastic reading experience.</i>
</div>
