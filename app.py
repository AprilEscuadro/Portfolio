from flask import Flask, render_template, abort

app = Flask(__name__)

# Edit your project text here. Set "draft" to False once you have checked it.
PROJECTS = [
    {
        "slug": "alisto",
        "title": "ALISTO",
        "cat": "UI/UX DESIGN",
        "short": "ALISTO",
        "sub": "Emergency Response",
        "summary": "Offline voice-activated emergency response, designed around four user roles.",
        "role": "UI/UX Designer & Front-End Developer",
        "tools": "Figma, Flask, HTML/CSS",
        "img": "cottage.jpg",
        "color": "#ffd3e4",
        "url": "https://github.com/AprilEscuadro/Alisto",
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
        "cat": "UI/UX + WEB",
        "short": "SIT-IN",
        "sub": "Lab Monitoring System",
        "summary": "Lab sit-in tracking and reservations for students and admins.",
        "role": "UI/UX Designer & Developer",
        "tools": "Flask, SQLite, Jinja2, JavaScript",
        "img": "green-door.jpeg",
        "color": "#ffe08a",
        "url": "https://github.com/AprilEscuadro/SitinMonitoringSystem",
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
        # No "slug" = card only, no story page yet.
        "title": "Auth System with JWT & RBAC",
        "cat": "WEB APP",
        "short": "AUTH",
        "sub": "JWT and Role Access",
        "summary": "Refresh token rotation, role-based access, and email verification.",
        "img": "meadow.jpg",
        "color": "#ffb27a",
    },
    {
        "title": "Library Management System",
        "cat": "WEB APP",
        "short": "LIBRARY",
        "sub": "Books and Borrowing",
        "img": "castle.jpg",
    },
    {
        "title": "Clinic Consultations Logging",
        "cat": "WEB APP",
        "short": "CLINIC",
        "sub": "Consultation Records",
        "img": "boat.jpg",
    },
    {
        "title": "UC ICT Congress Registration",
        "cat": "WEB APP",
        "short": "CONGRESS",
        "sub": "Event Registration",
        "img": "fox.jpg",
    },
    {
        "title": "Events Registration System",
        "cat": "WEB APP",
        "short": "EVENTS",
        "sub": "Attendee Management",
        "img": "mailbox.jpg",
    },
]

# Paste your profile URLs here. Empty ones are hidden.
LINKEDIN = ""
INSTAGRAM = ""


@app.context_processor
def social_links():
    return {"linkedin": LINKEDIN, "instagram": INSTAGRAM}


@app.route("/")
def home():
    return render_template("index.html", projects=PROJECTS)


@app.route("/works")
def works():
    return render_template("works.html", projects=PROJECTS)


@app.route("/work/<slug>")
def project(slug):
    for p in PROJECTS:
        if p.get("slug") == slug:
            return render_template("project.html", p=p)
    abort(404)


if __name__ == "__main__":
    app.run(debug=True)
