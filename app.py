import os

from flask import Flask, abort, redirect, render_template, request, url_for

app = Flask(__name__)

# Edit your project text here. Set "draft" to False once you have checked it.
# Projects without a "slug" show as a card only (no story page yet).
# Museum label (under each frame): "year" = date, "tools" = medium, "story" = a little history.
# Leave "year" out and the date line is hidden. CHECK every year before publishing.
#
# Pictures (files live in static/images/):
#   "shot" = LANDSCAPE screenshot (16:10) of the website's first screen. It is shown inside a
#            browser window in the frame. The URL in the window = "demo", else "url" (GitHub).
#   "img"  = the illustration. Used only when there is no "shot" (or the file is missing).
PROJECTS = [
    {
        "slug": "alisto",
        "title": "ALISTO",
        "cat": "UI/UX Design",
        "sub": "Offline voice-activated emergency response",
        "summary": "Offline voice-activated emergency response, designed around four user roles.",
        "role": "UI/UX Designer & Front-End Developer",
        "tools": "Figma, Flask, HTML/CSS",
        "img": "cottage.jpg",
        "shot": "alisto-portrait.png",  # first screen of https://alisto-five.vercel.app/
        "color": "#ffd3e4",
        "year": "2026",  # CHECK
        "story": "An offline, voice-activated emergency response device for older adults, designed around four user roles. My capstone, made for Barangay Sudlon II, Cebu City.",
        "url": "https://github.com/AprilEscuadro/Alisto",
        # paste the Vercel link here; the Live demo button shows when filled
        "demo": "https://alisto-five.vercel.app/",
        "draft": True,
        "problem": [
            "In an emergency, an older person may not be able to pick up a phone, "
            "and an internet connection is not always there.",
        ],
        "insight": [
            "The person who needs help should not have to manage an account. "
            "So the device user became a managed profile, not a login role.",
        ],
        "solution": [
            "A voice-activated device that works offline, with a red SOS button, "
            "a yellow Cancel button, and clear Listening and Emergency lights.",
            "Role-based screens for Elderly, Family, BHW, and Admin. I designed a "
            "10-screen Figma storyboard, the brand system, and an 8-screen prototype.",
        ],
    },
    {
        "slug": "ccs-sit-in",
        "title": "CCS Sit-in Monitoring",
        "cat": "UI/UX + Web",
        "sub": "Lab sit-in tracking and reservations",
        "summary": "Lab sit-in tracking and reservations for students and admins.",
        "role": "UI/UX Designer & Developer",
        "tools": "Flask, SQLite, Jinja2, JavaScript",
        "img": "green-door.jpeg",
        "shot": "sitin-monitoring.png",  # first screen of the sit-in system
        "color": "#ffe08a",
        "year": "2026",  # CHECK
        "story": "Lab sit-in tracking and reservations for students and admins, with a Software Availability per Lab view so students know before they book.",
        "url": "https://github.com/AprilEscuadro/SitinMonitoringSystem",
        "demo": "https://sitin-monitoring-system.onrender.com",
        "draft": True,
        "problem": [
            "Computer lab sit-ins and reservations need to be tracked for both "
            "students and admins.",
        ],
        "insight": [
            "Before reserving a lab, a student needs to know if it has the software "
            "they need.",
        ],
        "solution": [
            "Student reservations with a Software Availability per Lab view, plus an "
            "admin dashboard and leaderboard.",
            "I also fixed the notification panel scrolling and the leaderboard course filter.",
        ],
    },
    {
        "title": "Auth System with JWT & RBAC",
        "cat": "Web App",
        "sub": "Refresh token rotation, role-based access, and email verification",
        "story": "A web app built around refresh token rotation, role-based access, and email verification.",
        "img": "meadow.jpg",
        "color": "#ffb27a",
    },
    {
        "title": "Library Management System",
        "cat": "Web App",
        "sub": "Books and borrowing",
        "story": "A web app for managing books and borrowing.",
        "img": "castle.jpg",
    },
    {
        "title": "Clinic Consultations Logging",
        "cat": "Web App",
        "sub": "Consultation records",
        "story": "A web app for logging clinic consultation records.",
        "img": "boat.jpg",
    },
    {
        "title": "UC ICT Congress Registration",
        "cat": "Web App",
        "sub": "Event registration",
        "story": "A web app for event registration at the UC ICT Congress.",
        "img": "fox.jpg",
    },
    {
        "title": "Events Registration System",
        "cat": "Web App",
        "sub": "Attendee management",
        "story": "A web app for managing attendees and event registration.",
        "img": "mailbox.jpg",
    },
]

# If a screenshot file is not in static/images/ yet, skip it and keep the illustration
for _p in PROJECTS:
    if _p.get("shot") and not os.path.exists(
        os.path.join(app.static_folder, "images", _p["shot"])
    ):
        _p.pop("shot")

# "Skills & tools" card on the About page: (group name, [chips]). Based on resume.pdf.
SKILLS = [
    ("Design", ["UI/UX Design", "Wireframing", "Prototyping", "User Flows", "Storyboarding",
                "Design Systems", "Brand Guidelines", "Responsive Design"]),
    ("Quality assurance", ["Manual Testing", "Bug Reporting", "Usability Testing", "Debugging",
                           "Attention to Detail"]),
    ("Languages", ["Python", "JavaScript", "Java",
     "PHP", "C++", "SQL", "HTML5", "CSS3"]),
    ("Frameworks", ["Flask", "Jinja2", "Bootstrap", "Tailwind CSS (basics)"]),
    ("Databases", ["MySQL", "SQLite"]),
    ("Tools", ["Figma", "Git", "GitHub", "VS Code",
     "XAMPP", "Arduino/ESP32 (basics)"]),
]

# Put your resume at static/pdf/resume.pdf. The button only shows when the file exists.
CV_FILE = "pdf/resume.pdf"

# Edit this list for the "Highlights" section on the About page.
# Check every line before publishing: title, where, and when.
HIGHLIGHTS = [
    {"title": "BS Information Technology",
        "where": "University of Cebu, College of Computer Studies", "when": "4th year"},
    {"title": "ALISTO capstone: UI/UX & front-end",
        "where": "Barangay Sudlon II, Cebu City", "when": "Capstone"},
    {"title": "CCS Sit-in Monitoring System",
        "where": "Flask and SQLite", "when": "Project"},
    {"title": "TOPCIT exam",
        "where": "Test Of Practical Competency in IT", "when": "Level 2"},
]

EMAIL = "aprilescuadro2004@gmail.com"
GITHUB = "https://github.com/AprilEscuadro"
# Social profiles (shown in the footer). Empty ones are hidden.
FACEBOOK = "https://www.facebook.com/adde.2004"
INSTAGRAM = "https://www.instagram.com/_lostinapril_/"
LINKEDIN = ""


@app.context_processor
def site_globals():
    return {
        "email": EMAIL,
        "github": GITHUB,
        "facebook": FACEBOOK,
        "instagram": INSTAGRAM,
        "linkedin": LINKEDIN,
    }


@app.route("/")
def home():
    return render_template("index.html", projects=PROJECTS[:4])


@app.route("/about")
def about():
    has_cv = os.path.exists(os.path.join(app.static_folder, CV_FILE))
    return render_template(
        "about.html", skills=SKILLS, highlights=HIGHLIGHTS, cv=CV_FILE if has_cv else None
    )


@app.route("/portfolio")
def portfolio():
    return render_template("portfolio.html", projects=PROJECTS)


@app.route("/portfolio/<slug>")
def project(slug):
    for p in PROJECTS:
        if p.get("slug") == slug:
            return render_template("project.html", p=p)
    abort(404)


@app.route("/contact")
def contact():
    return render_template("contact.html", sent=request.args.get("sent") == "1")


# Old links keep working
@app.route("/works")
def old_works():
    return redirect(url_for("portfolio"), 301)


@app.route("/work/<slug>")
def old_project(slug):
    return redirect(url_for("project", slug=slug), 301)


@app.errorhandler(404)
def not_found(_):
    return render_template("404.html"), 404


if __name__ == "__main__":
    app.run(debug=True)
