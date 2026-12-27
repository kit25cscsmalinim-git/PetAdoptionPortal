# 🐾 PawBridge – Pet Adoption Listing Portal

### Every Pet Deserves a Loving Home.

PawBridge is a modern, responsive web-based Pet Adoption Listing Portal designed to connect people with pets looking for loving homes.

The platform simplifies the adoption journey by providing pet discovery, advanced search and filtering, pet listing management, guided adoption applications, application tracking, and shelter management tools.

Developed using **HTML5, CSS3, and Vanilla JavaScript (ES6+)**, PawBridge demonstrates practical frontend development, CRUD operations, browser-based data persistence, dynamic UI rendering, and application workflow management.

---

## 🚀 Features

### 🐶 Pet Discovery
- Browse available pets.
- Search by pet name, breed, species, city, and shelter.
- Filter by dogs, cats, rabbits, and birds.
- Filter by age, gender, size, location, and adoption fee.
- Check vaccination and compatibility details.
- Sort listings by newest, age, fee, and name.
- Save favourite pets.
- View detailed pet profiles.
- Share individual pet profiles using unique links.

### 📝 Pet Listing Management
- Publish new pet listings.
- Edit existing pet profiles.
- Real-time form validation.
- Drag-and-drop image uploading.
- Image compression using HTML5 Canvas.
- Image URL support.
- Live listing preview.

### ❤️ Adoption Application
- Two-step adoption application form.
- Applicant and residential information.
- Pet ownership experience.
- Adoption motivation.
- Duplicate active application prevention.
- Automatically generated tracking IDs.
- Application confirmation receipt.

### 🔎 Application Tracking
Track adoption requests using a Tracking ID or applicant email.

**Application Workflow:**

`Submitted → Under Review → Meet & Greet → Approved → Adopted`

Additional features:
- Visual progress tracker.
- Activity timeline.
- Coordinator notes.
- Meet & Greet scheduling.
- Application withdrawal.
- Rejected and Withdrawn states.

### 🏢 Shelter Management Dashboard
- Total pet listings.
- Active adoption requests.
- Successful adoptions.
- Approval rate.
- Review applications.
- Update application statuses.
- Schedule Meet & Greet appointments.
- Manage pet listings.
- Edit and delete listings.
- Automatic pet availability synchronization.

### 📊 Analytics & Data Management
- Adoption request funnel.
- Pet listings by species.
- Custom SVG charts.
- JSON data export.
- CSV report generation.
- JSON backup import.
- Demo data restoration.

### 💾 Data Persistence
- LocalStorage-based data storage.
- Persistent pet listings.
- Saved favourites.
- Adoption application records.
- Activity history.
- Workflow synchronization.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript ES6+ | Application functionality |
| DOM API | Dynamic content rendering |
| LocalStorage | Data persistence |
| HTML5 Canvas | Image compression |
| SVG | Analytics visualizations |
| Git | Version control |
| GitHub | Source code management |
| GitHub Pages | Website deployment |

**External Runtime Dependencies:** None.

---

## 📁 Project Structure

```text
PetAdoption/
│
├── assets/
│   └── images/
│
├── js/
│   ├── data.js
│   ├── utils.js
│   ├── store.js
│   ├── renderers.js
│   └── app.js
│
├── README.md
├── index.html
└── styles.css
```

---

## 🏗️ Application Architecture

PawBridge uses a modular JavaScript architecture.

| Module | Responsibility |
|---|---|
| data.js | Pet listings, sample applications, and workflow constants |
| utils.js | Formatting, validation utilities, image compression, and notifications |
| store.js | CRUD operations and LocalStorage management |
| renderers.js | Dynamic UI components, pet cards, tracking interface, and charts |
| app.js | Main application controller, navigation, filtering, and event handling |

The modular structure separates application logic, data handling, and UI rendering to improve maintainability and make future backend integration easier.

---

## 🔐 Security & Engineering Highlights

- HTML escaping to reduce XSS risks during dynamic rendering.
- Image URL sanitization.
- Client-side form validation.
- Centralized data management through the repository pattern.
- Consistent application status transitions.
- Automatic synchronization of pet availability.
- Client-side image compression.
- JSON data backup and restoration.

**Security Note:** The current version is a frontend-only application using LocalStorage. Production-level authentication, authorization, and secure database management would require a backend implementation.

---

## 🧪 Sample Tracking IDs

| Tracking ID | Pet | Status |
|---|---|---|
| PAW-2026-1043 | Simba | Submitted |
| PAW-2026-1041 | Daisy | Under Review |
| PAW-2026-1042 | Milo | Meet & Greet |
| PAW-2026-1039 | Coco | Approved |
| PAW-2026-1035 | Bruno & Pepper | Adopted |

---

## 🔮 Future Enhancements

- Flask backend integration.
- MySQL database connectivity.
- Secure user authentication.
- Role-based access control.
- REST API development.
- Email notifications.
- Cloud-based image storage.
- Advanced adoption analytics.
- Server-side application tracking.
- Secure shelter administration.

---

## 🎯 Skills Demonstrated

- Frontend Web Development
- JavaScript Programming
- DOM Manipulation
- CRUD Operations
- Responsive Web Design
- LocalStorage Management
- Modular Application Architecture
- Data Visualization
- Form Validation
- Basic Web Security
- Git and GitHub

---

## 👩‍💻 Developer

**Malini M**

B.E. Computer Science and Engineering  
Cyber Security

**Project:** PawBridge – Pet Adoption Listing Portal

**GitHub:** [kit25cscsmalinim-git](https://github.com/kit25cscsmalinim-git)

---
