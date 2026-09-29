# Database

The app expects the schema in `migrations/`. Apply new migrations by pasting
the file into the Supabase dashboard → SQL editor → Run, or with the CLI:

```sh
supabase link --project-ref <your-project-ref>
supabase db push
```

## 20260929000000_projects_tags_trash.sql

* Drops the global unique constraint on `logs.title` so two users (or one
  user) can have logs with the same name.
* Adds `projects` and `tags` tables.
* Adds `project_id`, `tags`, `is_favorite`, `deleted_at`, `updated_at` to `logs`.
* Adds owner-only row level security policies.
