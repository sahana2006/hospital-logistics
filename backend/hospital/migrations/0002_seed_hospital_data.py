from django.db import migrations


LOCATIONS = [
    {
        "name": "Reception",
        "floor": 0,
        "building": "Main Block",
        "location_type": "RECEPTION",
        "description": "Hospital reception and registration",
    },
    {
        "name": "Emergency",
        "floor": 0,
        "building": "Main Block",
        "location_type": "EMERGENCY",
        "description": "Emergency department",
    },
    {
        "name": "Pharmacy",
        "floor": 0,
        "building": "Main Block",
        "location_type": "PHARMACY",
        "description": "Central pharmacy",
    },
    {
        "name": "ICU",
        "floor": 1,
        "building": "Main Block",
        "location_type": "ICU",
        "description": "Intensive Care Unit",
    },
    {
        "name": "Ward A",
        "floor": 1,
        "building": "Main Block",
        "location_type": "WARD",
        "description": "General ward A",
    },
    {
        "name": "Ward B",
        "floor": 1,
        "building": "Main Block",
        "location_type": "WARD",
        "description": "General ward B",
    },
    {
        "name": "Laboratory",
        "floor": 2,
        "building": "Main Block",
        "location_type": "LABORATORY",
        "description": "Blood and pathology lab",
    },
    {
        "name": "MRI",
        "floor": 2,
        "building": "Main Block",
        "location_type": "MRI",
        "description": "MRI scanning room",
    },
    {
        "name": "CT Scan",
        "floor": 2,
        "building": "Main Block",
        "location_type": "CT_SCAN",
        "description": "CT imaging room",
    },
    {
        "name": "Operation Theatre",
        "floor": 3,
        "building": "Main Block",
        "location_type": "OPERATION_THEATRE",
        "description": "Surgical operation theatre",
    },
    {
        "name": "Elevator",
        "floor": 0,
        "building": "Main Block",
        "location_type": "ELEVATOR",
        "description": "Main elevator connecting all floors",
    },
    {
        "name": "Corridor Junction",
        "floor": 1,
        "building": "Main Block",
        "location_type": "CORRIDOR",
        "description": "Central corridor intersection",
    },
]

EDGES = [
    ("Reception", "Emergency", 10, 8),
    ("Reception", "Pharmacy", 12, 10),
    ("Reception", "Elevator", 8, 6),
    ("Emergency", "ICU", 20, 18),
    ("Emergency", "Elevator", 15, 12),
    ("Pharmacy", "Elevator", 10, 8),
    ("Elevator", "ICU", 15, 12),
    ("Elevator", "Laboratory", 20, 18),
    ("Elevator", "MRI", 22, 20),
    ("Elevator", "CT Scan", 24, 22),
    ("Elevator", "Operation Theatre", 28, 25),
    ("ICU", "Corridor Junction", 10, 8),
    ("Corridor Junction", "Ward A", 10, 8),
    ("Corridor Junction", "Ward B", 12, 10),
    ("Corridor Junction", "Laboratory", 18, 15),
    ("Corridor Junction", "MRI", 20, 18),
    ("Ward A", "Laboratory", 15, 12),
    ("Ward B", "Laboratory", 18, 15),
    ("Laboratory", "MRI", 12, 10),
    ("MRI", "CT Scan", 10, 8),
    ("CT Scan", "Operation Theatre", 15, 12),
    ("Ward A", "ICU", 14, 12),
    ("Ward B", "ICU", 16, 14),
]

LOCATION_NAMES = [location["name"] for location in LOCATIONS]


def seed_hospital_data(apps, schema_editor):
    HospitalLocation = apps.get_model("hospital", "HospitalLocation")
    HospitalEdge = apps.get_model("hospital", "HospitalEdge")

    location_map = {}
    for location_data in LOCATIONS:
        location, _ = HospitalLocation.objects.update_or_create(
            name=location_data["name"],
            defaults={
                "floor": location_data["floor"],
                "building": location_data["building"],
                "location_type": location_data["location_type"],
                "description": location_data["description"],
                "is_active": True,
            },
        )
        location_map[location_data["name"]] = location

    for from_name, to_name, distance_meters, travel_time_seconds in EDGES:
        HospitalEdge.objects.update_or_create(
            from_location=location_map[from_name],
            to_location=location_map[to_name],
            defaults={
                "distance_meters": distance_meters,
                "travel_time_seconds": travel_time_seconds,
                "is_bidirectional": True,
            },
        )


def unseed_hospital_data(apps, schema_editor):
    HospitalLocation = apps.get_model("hospital", "HospitalLocation")
    HospitalEdge = apps.get_model("hospital", "HospitalEdge")

    location_ids = list(
        HospitalLocation.objects.filter(name__in=LOCATION_NAMES).values_list("id", flat=True)
    )
    HospitalEdge.objects.filter(from_location_id__in=location_ids).delete()
    HospitalEdge.objects.filter(to_location_id__in=location_ids).delete()
    HospitalLocation.objects.filter(name__in=LOCATION_NAMES).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("hospital", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed_hospital_data, unseed_hospital_data),
    ]
