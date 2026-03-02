LUXE — Premium E-Commerce Website

A fully functional, responsive e-commerce web application built with pure HTML, CSS, and JavaScript.

🌐 Live Demo: https://JF0804.github.io/luxe-ecommerce

✨ Features
🛍️ Shopping

Browse 8+ premium products across 4 categories
Filter products by category (Electronics, Fashion, Beauty, Home)
Live search with instant results and keyword highlighting
Product detail page with image gallery, reviews, and ratings
Related products recommendation

🛒 Cart & Checkout

Add/remove items with quantity control
Persistent cart using localStorage
Coupon code system (LUXE20, SAVE10, FLAT50)
3-step checkout flow (Delivery → Payment → Confirm)
Multiple payment methods (Card, UPI, Cash on Delivery)
Order confirmation with unique Order ID

👤 Authentication

User registration with real-time password strength indicator
Login with email & password validation
Demo credentials for quick testing
Role-based access (Admin vs User)
Persistent sessions with localStorage

📦 Orders & Dashboard

Full order history with status tracking
Visual order tracking bar (Ordered → Confirmed → Shipped → Delivered)
Order detail modal with full breakdown
Cancel orders functionality
User dashboard with profile editing
Wishlist management
Account settings with toggle switches

👑 Admin Panel

Revenue analytics with custom Canvas charts
Bar chart — Daily revenue overview
Line chart — Monthly revenue trends
Donut chart — Sales by category
Full product management (Add / Edit / Delete)
Order management with live status updates
User management with role toggling
Search and filter across all tables


🛠️ Tech Stack
TechnologyUsageHTML5Page structure & semanticsCSS3Styling, animations, responsive designVanilla JavaScriptLogic, DOM manipulation, localStorageCanvas APICustom charts (no libraries!)localStorageData persistence (fake backend)Google FontsPlayfair Display + DM SansLive ServerDevelopment server

📁 Project Structure
luxe-ecommerce/
│
├── index.html          # Homepage — Hero, Categories, Products
├── login.html          # Login page
├── register.html       # Registration page
├── product.html        # Single product detail page
├── cart.html           # Cart + 3-step checkout
├── orders.html         # Order history + tracking
├── dashboard.html      # User profile + wishlist + settings
├── admin.html          # Admin panel
│
├── css/
│   ├── style.css       # Global design system + CSS variables
│   ├── navbar.css      # Navigation styles
│   ├── auth.css        # Login/Register styles
│   ├── cart.css        # Cart & checkout styles
│   ├── dashboard.css   # Dashboard & orders styles
│   ├── admin.css       # Admin panel styles
│   └── product.css     # Product detail styles
│
├── js/
│   ├── products.js     # Product data & render functions
│   ├── cart.js         # Cart logic & checkout flow
│   ├── auth.js         # Authentication logic
│   ├── orders.js       # Orders & dashboard logic
│   ├── admin.js        # Admin panel logic
│   ├── product.js      # Product detail page logic
│   └── app.js          # Global app logic & navbar
│
└── assets/
    └── images/         # Project images

🚀 Getting Started
Option 1 — Live Demo
Click the live demo link above — no setup needed!
Option 2 — Run Locally
bash# 1. Clone the repository
git clone https://github.com/JF0804/luxe-ecommerce.git

# 2. Open in VS Code
cd luxe-ecommerce
code .

# 3. Install Live Server extension in VS Code

# 4. Right click index.html → "Open with Live Server"

🧪 Demo Credentials
RoleEmailPassword👤 Userdemo@luxe.comdemo1234👑 Adminadmin@luxe.comadmin1234

🎯 Coupon Codes
CodeDiscountLUXE2020% offSAVE1010% offFLAT50$50 off

📱 Responsive Design
DeviceSupport🖥️ Desktop (1440px+)✅ Full layout💻 Laptop (1024px)✅ Adapted layout📱 Tablet (768px)✅ Stacked layout📱 Mobile (375px)✅ Mobile optimized

🔮 Upcoming Features (Phase 2)

 React.js conversion
 Node.js + Express backend
 MongoDB database
 JWT authentication
 Stripe payment integration
 Email notifications
 Product image uploads
 Deployment on Vercel + Render


👨‍💻 Author
Jude Felix

GitHub: @JF0804
Project: LUXE E-Commerce


📄 License
This project is open source and available under the MIT License.

🙏 Acknowledgements

Google Fonts — Playfair Display & DM Sans
Emoji icons for product display
Inspired by modern luxury e-commerce platforms


⭐ If you found this project helpful, please give it a star! ⭐
