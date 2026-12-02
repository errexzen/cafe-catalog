from django.db import migrations

GROUP_NAME = "Café managers"
CONTENT_MODELS = {
    "catalog": (
        "category", "product", "ingredient", "allergen",
        "productingredient", "productallergen", "productimage",
    ),
    "cafe": ("cafeinformation", "openinghours", "galleryimage"),
}


def create_group(apps, schema_editor):
    alias = schema_editor.connection.alias
    Group = apps.get_model("auth", "Group")
    Permission = apps.get_model("auth", "Permission")
    ContentType = apps.get_model("contenttypes", "ContentType")
    group, _ = Group.objects.using(alias).get_or_create(name=GROUP_NAME)
    permissions = []
    for app_label, models in CONTENT_MODELS.items():
        for model in models:
            content_type, _ = ContentType.objects.using(alias).get_or_create(
                app_label=app_label, model=model
            )
            for action in ("view", "add", "change", "delete"):
                if action == "delete" and model == "cafeinformation":
                    continue
                permission, _ = Permission.objects.using(alias).get_or_create(
                    content_type=content_type,
                    codename=f"{action}_{model}",
                    defaults={"name": f"Can {action} {model}"},
                )
                permissions.append(permission)
    group.permissions.add(*permissions)


class Migration(migrations.Migration):
    dependencies = [
        ("catalog", "0001_initial"),
        ("cafe", "0001_initial"),
        ("auth", "0012_alter_user_first_name_max_length"),
    ]
    # Retain staff group memberships if the migration is rolled back.
    operations = [migrations.RunPython(create_group, migrations.RunPython.noop)]
