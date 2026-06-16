import uuid
from datetime import date
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.models import (
    User, Subsidiary, SubsidiaryStat, Category, Job, JobDetail
)
from app.utils.auth import hash_password


# ─── Subsidiary Data ───

SUBSIDIARIES_DATA = [
    {
        "key": "jotofa",
        "label": "JOTOFA Group",
        "name": "JOTOFA Group",
        "tagline": "Powering progress across Tanzania through diversified excellence",
        "logo": "/images/jotofa-logo.png",
        "hero_image": "/images/jotofa-hero-1.jpeg",
        "sort_order": 0,
        "stats": [
            {"label": "Employees", "value": "1,200+", "sort_order": 0},
            {"label": "Subsidiaries", "value": "5", "sort_order": 1},
            {"label": "Country", "value": "Tanzania", "sort_order": 2},
        ],
    },
    {
        "key": "utec",
        "label": "UTEC Solutions",
        "name": "UTEC Solutions",
        "tagline": "Driving digital transformation through innovative technology solutions",
        "logo": "/images/utec.png",
        "hero_image": "/images/jotofa-hero-2.jpeg",
        "sort_order": 1,
        "stats": [
            {"label": "Employees", "value": "200+", "sort_order": 0},
            {"label": "Focus", "value": "IT & Tech", "sort_order": 1},
            {"label": "Country", "value": "Tanzania", "sort_order": 2},
        ],
    },
    {
        "key": "courier",
        "label": "Courier & Logistics",
        "name": "Courier & Logistics",
        "tagline": "Delivering reliability — connecting businesses across Tanzania every day",
        "logo": "/images/courier.png",
        "hero_image": "/images/jotofa-hero-3.jpeg",
        "sort_order": 2,
        "stats": [
            {"label": "Employees", "value": "300+", "sort_order": 0},
            {"label": "Focus", "value": "Logistics", "sort_order": 1},
            {"label": "Country", "value": "Tanzania", "sort_order": 2},
        ],
    },
    {
        "key": "cleaning",
        "label": "Cleaning & Maids",
        "name": "Cleaning & Maids",
        "tagline": "Setting the standard for professional cleaning services across the region",
        "logo": "/images/cleaning.png",
        "hero_image": "/images/jotofa-hero-1.jpeg",
        "sort_order": 3,
        "stats": [
            {"label": "Employees", "value": "250+", "sort_order": 0},
            {"label": "Focus", "value": "Facility Services", "sort_order": 1},
            {"label": "Country", "value": "Tanzania", "sort_order": 2},
        ],
    },
    {
        "key": "security",
        "label": "Security",
        "name": "JOTOFA Security",
        "tagline": "Protecting businesses, assets, and people with trusted security solutions",
        "logo": "/images/security.png",
        "hero_image": "/images/jotofa-hero-2.jpeg",
        "sort_order": 4,
        "stats": [
            {"label": "Employees", "value": "350+", "sort_order": 0},
            {"label": "Focus", "value": "Security", "sort_order": 1},
            {"label": "Country", "value": "Tanzania", "sort_order": 2},
        ],
    },
    {
        "key": "staffing",
        "label": "Staffing & Labour",
        "name": "Staffing & Labour",
        "tagline": "Connecting talent with opportunity — powering Tanzania's workforce",
        "logo": "/images/staffing.png",
        "hero_image": "/images/jotofa-hero-3.jpeg",
        "sort_order": 5,
        "stats": [
            {"label": "Employees", "value": "150+", "sort_order": 0},
            {"label": "Focus", "value": "HR & Staffing", "sort_order": 1},
            {"label": "Country", "value": "Tanzania", "sort_order": 2},
        ],
    },
]

# ─── Category Data ───

CATEGORIES_DATA = [
    {"name": "Information Technology", "sort_order": 0},
    {"name": "Supply Chain & Logistics", "sort_order": 1},
    {"name": "Operations", "sort_order": 2},
    {"name": "Security & Safety", "sort_order": 3},
    {"name": "Human Resources", "sort_order": 4},
    {"name": "Quality Assurance", "sort_order": 5},
]

# ─── Job Data ───

JOBS_DATA = [
    {
        "job_id": "JTG-001",
        "title": "Network Engineer",
        "category_name": "Information Technology",
        "subsidiary_key": "utec",
        "company_name": "UTEC Solutions",
        "location": "Dar es Salaam",
        "remote": False,
        "type": "Full-time",
        "description": "Join UTEC Solutions as a Network Engineer and play a pivotal role in designing, implementing, and maintaining enterprise-grade network infrastructure. You will be responsible for ensuring network reliability, security, and performance across all JOTOFA GROUP operations, supporting our mission to power progress through technology across Tanzania.",
        "deadline": date(2026, 6, 15),
        "details": [
            {"section": "qualifications", "content": "Bachelor's degree in Computer Science, IT, or related field", "sort_order": 0},
            {"section": "qualifications", "content": "CCNA/CCNP certification preferred", "sort_order": 1},
            {"section": "qualifications", "content": "3+ years of enterprise network engineering experience", "sort_order": 2},
            {"section": "qualifications", "content": "Strong knowledge of TCP/IP, routing protocols (OSPF, BGP), VPNs", "sort_order": 3},
            {"section": "qualifications", "content": "Experience with Cisco, Juniper, or Fortinet equipment", "sort_order": 4},
            {"section": "responsibilities", "content": "Design and implement scalable network architectures", "sort_order": 0},
            {"section": "responsibilities", "content": "Monitor network performance and troubleshoot issues", "sort_order": 1},
            {"section": "responsibilities", "content": "Manage firewall configurations and security policies", "sort_order": 2},
            {"section": "responsibilities", "content": "Plan and execute network upgrades and expansions", "sort_order": 3},
            {"section": "responsibilities", "content": "Provide technical guidance to junior team members", "sort_order": 4},
            {"section": "requirements", "content": "Proficiency in network monitoring tools (SolarWinds, PRTG)", "sort_order": 0},
            {"section": "requirements", "content": "Experience with SD-WAN and cloud networking", "sort_order": 1},
            {"section": "requirements", "content": "Strong analytical and problem-solving skills", "sort_order": 2},
            {"section": "requirements", "content": "Excellent communication and documentation abilities", "sort_order": 3},
            {"section": "requirements", "content": "Ability to work on-call for critical incidents", "sort_order": 4},
            {"section": "benefits", "content": "Competitive salary with annual performance bonus", "sort_order": 0},
            {"section": "benefits", "content": "Health insurance for employee and dependents", "sort_order": 1},
            {"section": "benefits", "content": "Professional development and certification sponsorship", "sort_order": 2},
            {"section": "benefits", "content": "Flexible work arrangements", "sort_order": 3},
            {"section": "benefits", "content": "22 days annual leave", "sort_order": 4},
        ],
    },
    {
        "job_id": "JTG-002",
        "title": "Logistics Coordinator",
        "category_name": "Supply Chain & Logistics",
        "subsidiary_key": "courier",
        "company_name": "Courier & Logistics",
        "location": "Dar es Salaam",
        "remote": False,
        "type": "Full-time",
        "description": "As a Logistics Coordinator at Courier & Logistics, you will oversee the efficient movement of goods across our distribution network. You'll coordinate between suppliers, warehouses, and delivery teams to ensure timely and cost-effective service delivery that keeps Tanzania's businesses running smoothly.",
        "deadline": date(2026, 6, 20),
        "details": [
            {"section": "qualifications", "content": "Bachelor's degree in Logistics, Supply Chain, or Business Administration", "sort_order": 0},
            {"section": "qualifications", "content": "2+ years in logistics or supply chain coordination", "sort_order": 1},
            {"section": "qualifications", "content": "Knowledge of warehouse management systems", "sort_order": 2},
            {"section": "qualifications", "content": "Understanding of Tanzanian transport regulations", "sort_order": 3},
            {"section": "qualifications", "content": "Proficiency in MS Excel and logistics software", "sort_order": 4},
            {"section": "responsibilities", "content": "Coordinate daily shipment scheduling and route planning", "sort_order": 0},
            {"section": "responsibilities", "content": "Monitor inventory levels and manage stock replenishment", "sort_order": 1},
            {"section": "responsibilities", "content": "Liaise with transport providers and negotiate rates", "sort_order": 2},
            {"section": "responsibilities", "content": "Track and report on key logistics KPIs", "sort_order": 3},
            {"section": "responsibilities", "content": "Resolve delivery issues and customer complaints promptly", "sort_order": 4},
            {"section": "requirements", "content": "Strong organizational and multitasking skills", "sort_order": 0},
            {"section": "requirements", "content": "Excellent interpersonal and negotiation abilities", "sort_order": 1},
            {"section": "requirements", "content": "Experience with ERP systems (SAP, Oracle preferred)", "sort_order": 2},
            {"section": "requirements", "content": "Ability to work under pressure and meet tight deadlines", "sort_order": 3},
            {"section": "requirements", "content": "Valid driver's license", "sort_order": 4},
            {"section": "benefits", "content": "Competitive salary with performance incentives", "sort_order": 0},
            {"section": "benefits", "content": "Health and life insurance coverage", "sort_order": 1},
            {"section": "benefits", "content": "Career advancement opportunities across the group", "sort_order": 2},
            {"section": "benefits", "content": "Transport allowance", "sort_order": 3},
            {"section": "benefits", "content": "20 days annual leave", "sort_order": 4},
        ],
    },
    {
        "job_id": "JTG-003",
        "title": "Operations Supervisor",
        "category_name": "Operations",
        "subsidiary_key": "cleaning",
        "company_name": "Cleaning & Maids",
        "location": "Arusha",
        "remote": False,
        "type": "Full-time",
        "description": "Lead field operations for Cleaning & Maids in Arusha, ensuring our professional cleaning services meet the highest standards. You'll manage teams, maintain client relationships, and drive operational excellence that makes a tangible difference in workplaces and homes across the region.",
        "deadline": date(2026, 5, 31),
        "details": [
            {"section": "qualifications", "content": "Diploma or Bachelor's in Business Management or related field", "sort_order": 0},
            {"section": "qualifications", "content": "2+ years supervisory experience in service operations", "sort_order": 1},
            {"section": "qualifications", "content": "Knowledge of cleaning industry standards and safety protocols", "sort_order": 2},
            {"section": "qualifications", "content": "Experience managing teams of 15+ personnel", "sort_order": 3},
            {"section": "qualifications", "content": "Strong customer service orientation", "sort_order": 4},
            {"section": "responsibilities", "content": "Supervise and schedule cleaning teams across assigned sites", "sort_order": 0},
            {"section": "responsibilities", "content": "Conduct quality inspections and ensure compliance with standards", "sort_order": 1},
            {"section": "responsibilities", "content": "Train and onboard new cleaning staff", "sort_order": 2},
            {"section": "responsibilities", "content": "Manage client relationships and address service concerns", "sort_order": 3},
            {"section": "responsibilities", "content": "Control operational costs and manage supplies inventory", "sort_order": 4},
            {"section": "requirements", "content": "Strong leadership and team management skills", "sort_order": 0},
            {"section": "requirements", "content": "Excellent time management and organizational abilities", "sort_order": 1},
            {"section": "requirements", "content": "Basic proficiency in reporting tools and spreadsheets", "sort_order": 2},
            {"section": "requirements", "content": "Willingness to work flexible hours including weekends", "sort_order": 3},
            {"section": "requirements", "content": "Own reliable transport preferred", "sort_order": 4},
            {"section": "benefits", "content": "Competitive salary with site performance bonuses", "sort_order": 0},
            {"section": "benefits", "content": "Health insurance coverage", "sort_order": 1},
            {"section": "benefits", "content": "Uniform and equipment provided", "sort_order": 2},
            {"section": "benefits", "content": "Training and professional development programs", "sort_order": 3},
            {"section": "benefits", "content": "18 days annual leave", "sort_order": 4},
        ],
    },
    {
        "job_id": "JTG-004",
        "title": "Security Operations Manager",
        "category_name": "Security & Safety",
        "subsidiary_key": "security",
        "company_name": "JOTOFA Security",
        "location": "Dar es Salaam",
        "remote": False,
        "type": "Full-time",
        "description": "Take command of security operations at JOTOFA Security, where you'll lead a team protecting businesses, assets, and people across Dar es Salaam. This role combines strategic planning with hands-on operational management in one of Tanzania's fastest-growing security companies.",
        "deadline": date(2026, 7, 1),
        "details": [
            {"section": "qualifications", "content": "Bachelor's degree in Security Management, Criminology, or related field", "sort_order": 0},
            {"section": "qualifications", "content": "5+ years in security operations, 2+ in management", "sort_order": 1},
            {"section": "qualifications", "content": "Military or law enforcement background preferred", "sort_order": 2},
            {"section": "qualifications", "content": "Certification in security management (CPP, PSP, or equivalent)", "sort_order": 3},
            {"section": "qualifications", "content": "Knowledge of Tanzanian security regulations", "sort_order": 4},
            {"section": "responsibilities", "content": "Oversee all security operations in the Dar es Salaam region", "sort_order": 0},
            {"section": "responsibilities", "content": "Develop and implement security protocols and emergency response plans", "sort_order": 1},
            {"section": "responsibilities", "content": "Manage and train security personnel across multiple sites", "sort_order": 2},
            {"section": "responsibilities", "content": "Conduct risk assessments and vulnerability analyses", "sort_order": 3},
            {"section": "responsibilities", "content": "Maintain client relationships and prepare operational reports", "sort_order": 4},
            {"section": "requirements", "content": "Strong leadership and decision-making under pressure", "sort_order": 0},
            {"section": "requirements", "content": "Excellent written and verbal communication skills", "sort_order": 1},
            {"section": "requirements", "content": "Experience with electronic security systems (CCTV, access control)", "sort_order": 2},
            {"section": "requirements", "content": "Ability to manage multiple priorities simultaneously", "sort_order": 3},
            {"section": "requirements", "content": "Clean criminal record and background check", "sort_order": 4},
            {"section": "benefits", "content": "Competitive salary with operational performance bonus", "sort_order": 0},
            {"section": "benefits", "content": "Comprehensive health and life insurance", "sort_order": 1},
            {"section": "benefits", "content": "Company vehicle for operational use", "sort_order": 2},
            {"section": "benefits", "content": "Advanced security training and certifications sponsored", "sort_order": 3},
            {"section": "benefits", "content": "25 days annual leave", "sort_order": 4},
        ],
    },
    {
        "job_id": "JTG-005",
        "title": "HR & Recruitment Specialist",
        "category_name": "Human Resources",
        "subsidiary_key": "staffing",
        "company_name": "Staffing & Labour",
        "location": "Dar es Salaam",
        "remote": True,
        "type": "Full-time",
        "description": "Join Staffing & Labour as an HR & Recruitment Specialist and be the bridge between talented professionals and their dream careers. You'll manage the full recruitment lifecycle for JOTOFA GROUP, identifying top talent that will help power progress across Tanzania. This role offers remote flexibility.",
        "deadline": date(2026, 6, 10),
        "details": [
            {"section": "qualifications", "content": "Bachelor's degree in Human Resources, Business Administration, or Psychology", "sort_order": 0},
            {"section": "qualifications", "content": "3+ years in HR with strong recruitment focus", "sort_order": 1},
            {"section": "qualifications", "content": "CHRP certification or equivalent preferred", "sort_order": 2},
            {"section": "qualifications", "content": "Knowledge of Tanzanian labor laws and employment regulations", "sort_order": 3},
            {"section": "qualifications", "content": "Experience with applicant tracking systems (ATS)", "sort_order": 4},
            {"section": "responsibilities", "content": "Manage end-to-end recruitment for positions across all subsidiaries", "sort_order": 0},
            {"section": "responsibilities", "content": "Develop job descriptions and person specifications", "sort_order": 1},
            {"section": "responsibilities", "content": "Screen candidates, conduct interviews, and coordinate hiring processes", "sort_order": 2},
            {"section": "responsibilities", "content": "Maintain and develop the talent pipeline and candidate database", "sort_order": 3},
            {"section": "responsibilities", "content": "Ensure compliance with labor laws and company policies", "sort_order": 4},
            {"section": "requirements", "content": "Strong interpersonal and communication skills", "sort_order": 0},
            {"section": "requirements", "content": "Proficiency in HR software and Microsoft Office Suite", "sort_order": 1},
            {"section": "requirements", "content": "Ability to handle confidential information with discretion", "sort_order": 2},
            {"section": "requirements", "content": "Excellent organizational and time management skills", "sort_order": 3},
            {"section": "requirements", "content": "Self-motivated with ability to work independently (remote role)", "sort_order": 4},
            {"section": "benefits", "content": "Competitive salary with placement performance bonus", "sort_order": 0},
            {"section": "benefits", "content": "Remote work flexibility", "sort_order": 1},
            {"section": "benefits", "content": "Health insurance for employee and dependents", "sort_order": 2},
            {"section": "benefits", "content": "Professional development and certification sponsorship", "sort_order": 3},
            {"section": "benefits", "content": "24 days annual leave", "sort_order": 4},
        ],
    },
    {
        "job_id": "JTG-006",
        "title": "Software Developer",
        "category_name": "Information Technology",
        "subsidiary_key": "utec",
        "company_name": "UTEC Solutions",
        "location": "Dar es Salaam",
        "remote": True,
        "type": "Full-time",
        "description": "Build the future with UTEC Solutions as a Software Developer. You'll design and develop innovative software solutions that power JOTOFA GROUP's digital transformation, from enterprise applications to smart city platforms. This role offers remote flexibility for developers anywhere in Tanzania.",
        "deadline": date(2026, 6, 25),
        "details": [
            {"section": "qualifications", "content": "Bachelor's degree in Computer Science, Software Engineering, or related field", "sort_order": 0},
            {"section": "qualifications", "content": "3+ years of professional software development experience", "sort_order": 1},
            {"section": "qualifications", "content": "Proficiency in TypeScript/JavaScript, Python, or Java", "sort_order": 2},
            {"section": "qualifications", "content": "Experience with React, Next.js, or similar frameworks", "sort_order": 3},
            {"section": "qualifications", "content": "Understanding of RESTful APIs and database design", "sort_order": 4},
            {"section": "responsibilities", "content": "Design, develop, and maintain web and mobile applications", "sort_order": 0},
            {"section": "responsibilities", "content": "Write clean, testable, and well-documented code", "sort_order": 1},
            {"section": "responsibilities", "content": "Collaborate with cross-functional teams on product development", "sort_order": 2},
            {"section": "responsibilities", "content": "Participate in code reviews and maintain code quality standards", "sort_order": 3},
            {"section": "responsibilities", "content": "Troubleshoot and resolve software defects and performance issues", "sort_order": 4},
            {"section": "requirements", "content": "Experience with Git version control and CI/CD pipelines", "sort_order": 0},
            {"section": "requirements", "content": "Familiarity with cloud platforms (AWS, Azure, or GCP)", "sort_order": 1},
            {"section": "requirements", "content": "Strong problem-solving and analytical thinking", "sort_order": 2},
            {"section": "requirements", "content": "Excellent communication skills for remote collaboration", "sort_order": 3},
            {"section": "requirements", "content": "Portfolio of shipped projects or open-source contributions", "sort_order": 4},
            {"section": "benefits", "content": "Competitive salary with technology skills allowance", "sort_order": 0},
            {"section": "benefits", "content": "Remote work with flexible hours", "sort_order": 1},
            {"section": "benefits", "content": "Latest hardware and development tools provided", "sort_order": 2},
            {"section": "benefits", "content": "Conference attendance and learning budget", "sort_order": 3},
            {"section": "benefits", "content": "22 days annual leave", "sort_order": 4},
        ],
    },
    {
        "job_id": "JTG-007",
        "title": "Fleet Manager",
        "category_name": "Supply Chain & Logistics",
        "subsidiary_key": "courier",
        "company_name": "Courier & Logistics",
        "location": "Mwanza",
        "remote": False,
        "type": "Full-time",
        "description": "Manage the vehicle fleet that keeps Tanzania moving. As Fleet Manager at Courier & Logistics in Mwanza, you'll oversee vehicle procurement, maintenance, and driver management to ensure our logistics operations run efficiently and safely across the Lake Zone region.",
        "deadline": date(2026, 7, 15),
        "details": [
            {"section": "qualifications", "content": "Bachelor's degree in Logistics, Transport Management, or related field", "sort_order": 0},
            {"section": "qualifications", "content": "4+ years in fleet management or transport operations", "sort_order": 1},
            {"section": "qualifications", "content": "Knowledge of vehicle maintenance and fleet tracking systems", "sort_order": 2},
            {"section": "qualifications", "content": "Understanding of Tanzanian transport regulations and compliance", "sort_order": 3},
            {"section": "qualifications", "content": "Experience managing fleets of 30+ vehicles", "sort_order": 4},
            {"section": "responsibilities", "content": "Oversee fleet procurement, allocation, and disposal", "sort_order": 0},
            {"section": "responsibilities", "content": "Implement and manage GPS tracking and fleet telematics systems", "sort_order": 1},
            {"section": "responsibilities", "content": "Coordinate vehicle maintenance schedules and repairs", "sort_order": 2},
            {"section": "responsibilities", "content": "Manage driver recruitment, training, and performance monitoring", "sort_order": 3},
            {"section": "responsibilities", "content": "Ensure regulatory compliance and vehicle documentation", "sort_order": 4},
            {"section": "requirements", "content": "Strong analytical skills for fleet cost optimization", "sort_order": 0},
            {"section": "requirements", "content": "Experience with fleet management software", "sort_order": 1},
            {"section": "requirements", "content": "Excellent vendor and supplier management abilities", "sort_order": 2},
            {"section": "requirements", "content": "Budget management and cost control experience", "sort_order": 3},
            {"section": "requirements", "content": "Valid driver's license with clean record", "sort_order": 4},
            {"section": "benefits", "content": "Competitive salary with fleet performance bonus", "sort_order": 0},
            {"section": "benefits", "content": "Health and accident insurance coverage", "sort_order": 1},
            {"section": "benefits", "content": "Company vehicle for operational use", "sort_order": 2},
            {"section": "benefits", "content": "Career growth within the logistics division", "sort_order": 3},
            {"section": "benefits", "content": "20 days annual leave", "sort_order": 4},
        ],
    },
    {
        "job_id": "JTG-008",
        "title": "Facility Inspector",
        "category_name": "Quality Assurance",
        "subsidiary_key": "cleaning",
        "company_name": "Cleaning & Maids",
        "location": "Dodoma",
        "remote": False,
        "type": "Full-time",
        "description": "Ensure excellence at every site as a Facility Inspector for Cleaning & Maids in Dodoma. You'll conduct quality audits, implement improvement plans, and verify that our cleaning services consistently exceed client expectations across government buildings, offices, and residential properties.",
        "deadline": date(2026, 6, 30),
        "details": [
            {"section": "qualifications", "content": "Diploma in Quality Management, Facilities Management, or related field", "sort_order": 0},
            {"section": "qualifications", "content": "2+ years in quality inspection or facilities management", "sort_order": 1},
            {"section": "qualifications", "content": "Knowledge of cleaning standards and health & safety regulations", "sort_order": 2},
            {"section": "qualifications", "content": "Strong attention to detail and documentation skills", "sort_order": 3},
            {"section": "qualifications", "content": "Experience with quality management systems (ISO 9001 preferred)", "sort_order": 4},
            {"section": "responsibilities", "content": "Conduct regular site inspections and quality audits", "sort_order": 0},
            {"section": "responsibilities", "content": "Document findings and prepare detailed inspection reports", "sort_order": 1},
            {"section": "responsibilities", "content": "Follow up on corrective actions and improvement plans", "sort_order": 2},
            {"section": "responsibilities", "content": "Train cleaning teams on quality standards and best practices", "sort_order": 3},
            {"section": "responsibilities", "content": "Maintain inspection schedules and client communication", "sort_order": 4},
            {"section": "requirements", "content": "Meticulous attention to detail", "sort_order": 0},
            {"section": "requirements", "content": "Strong written reporting skills", "sort_order": 1},
            {"section": "requirements", "content": "Ability to work independently across multiple sites", "sort_order": 2},
            {"section": "requirements", "content": "Proficiency in mobile inspection tools and apps", "sort_order": 3},
            {"section": "requirements", "content": "Reliable transport for site visits", "sort_order": 4},
            {"section": "benefits", "content": "Competitive salary with inspection quality bonus", "sort_order": 0},
            {"section": "benefits", "content": "Health insurance coverage", "sort_order": 1},
            {"section": "benefits", "content": "Transport allowance for site visits", "sort_order": 2},
            {"section": "benefits", "content": "Training and career development opportunities", "sort_order": 3},
            {"section": "benefits", "content": "18 days annual leave", "sort_order": 4},
        ],
    },
]


async def seed_database(db: AsyncSession) -> None:
    """Seed the database with initial data if empty."""

    # Check if already seeded
    result = await db.execute(select(User).limit(1))
    if result.scalar_one_or_none() is not None:
        return

    # ─── Create Admin User ───
    admin = User(
        email="admin@jotofa.co.tz",
        password_hash=hash_password("admin123"),
        name="JOTOFA Admin",
        role="admin",
        is_active=True,
    )
    db.add(admin)

    # ─── Create Subsidiaries ───
    subsidiary_map = {}
    for sub_data in SUBSIDIARIES_DATA:
        stats_data = sub_data.pop("stats")
        sub = Subsidiary(**sub_data)
        db.add(sub)
        await db.flush()
        subsidiary_map[sub.key] = sub.id

        for stat_data in stats_data:
            stat = SubsidiaryStat(
                subsidiary_id=sub.id,
                **stat_data,
            )
            db.add(stat)

    # ─── Create Categories ───
    category_map = {}
    for cat_data in CATEGORIES_DATA:
        cat = Category(**cat_data)
        db.add(cat)
        await db.flush()
        category_map[cat.name] = cat.id

    # ─── Create Jobs ───
    for job_data in JOBS_DATA:
        details_data = job_data.pop("details")
        category_name = job_data.pop("category_name")
        subsidiary_key = job_data.pop("subsidiary_key")

        job = Job(
            **job_data,
            category_id=category_map.get(category_name),
            subsidiary_id=subsidiary_map.get(subsidiary_key),
        )
        db.add(job)
        await db.flush()

        for detail_data in details_data:
            detail = JobDetail(
                job_id=job.id,
                **detail_data,
            )
            db.add(detail)

    await db.commit()
    print("✅ Database seeded successfully!")
