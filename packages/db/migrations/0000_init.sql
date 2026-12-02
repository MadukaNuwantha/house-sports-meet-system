CREATE EXTENSION IF NOT EXISTS pg_trgm;--> statement-breakpoint
CREATE TABLE "academic_years" (
	"year" integer PRIMARY KEY NOT NULL,
	"is_current" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "age_group_grades" (
	"year" integer NOT NULL,
	"grade_code" text NOT NULL,
	"age_group_code" text NOT NULL,
	CONSTRAINT "age_group_grades_year_grade_code_pk" PRIMARY KEY("year","grade_code")
);
--> statement-breakpoint
CREATE TABLE "age_groups" (
	"code" text PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"sort_order" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "grades" (
	"code" text PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"sort_order" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "house_profile" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"house_name" text NOT NULL,
	"school_name" text NOT NULL,
	"logo_key" text,
	"brand" jsonb,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "house_role_types" (
	"key" text PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"kind" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "houses" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"colour" text NOT NULL,
	"is_ours" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "points_rules" (
	"place" integer PRIMARY KEY NOT NULL,
	"points" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "house_officials" (
	"year" integer NOT NULL,
	"role_key" text NOT NULL,
	"display_name" text NOT NULL,
	"user_id" integer,
	"student_id" integer,
	CONSTRAINT "house_officials_year_role_key_pk" PRIMARY KEY("year","role_key")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" integer NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "student_years" (
	"student_id" integer NOT NULL,
	"year" integer NOT NULL,
	"grade_code" text NOT NULL,
	CONSTRAINT "student_years_student_id_year_pk" PRIMARY KEY("student_id","year")
);
--> statement-breakpoint
CREATE TABLE "students" (
	"id" serial PRIMARY KEY NOT NULL,
	"admission_no" text NOT NULL,
	"full_name" text NOT NULL,
	"gender" text NOT NULL,
	"date_of_birth" text,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "students_admission_no_unique" UNIQUE("admission_no")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"role" text NOT NULL,
	"position" text,
	"status" text DEFAULT 'invited' NOT NULL,
	"last_sign_in_at" timestamp with time zone,
	"added_by" integer,
	"student_id" integer
);
--> statement-breakpoint
CREATE TABLE "entries" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_id" integer NOT NULL,
	"student_id" integer NOT NULL,
	"slot" integer DEFAULT 1 NOT NULL,
	"state" text DEFAULT 'draft' NOT NULL,
	"submitted_by" integer,
	"submitted_at" timestamp with time zone,
	"decided_by" integer,
	"decided_at" timestamp with time zone,
	"reject_reason" text,
	CONSTRAINT "entries_event_student" UNIQUE("event_id","student_id")
);
--> statement-breakpoint
CREATE TABLE "event_defs" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"type" text NOT NULL,
	CONSTRAINT "event_defs_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" serial PRIMARY KEY NOT NULL,
	"meet_id" integer NOT NULL,
	"event_def_id" integer NOT NULL,
	"age_group_code" text NOT NULL,
	"gender" text NOT NULL,
	"status" text DEFAULT 'scheduled' NOT NULL,
	CONSTRAINT "events_category" UNIQUE("meet_id","event_def_id","age_group_code","gender")
);
--> statement-breakpoint
CREATE TABLE "meets" (
	"id" serial PRIMARY KEY NOT NULL,
	"year" integer NOT NULL,
	"date" date NOT NULL,
	"venue" text NOT NULL,
	"status" text DEFAULT 'upcoming' NOT NULL,
	CONSTRAINT "meets_year_unique" UNIQUE("year")
);
--> statement-breakpoint
CREATE TABLE "results" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_id" integer NOT NULL,
	"house_id" text NOT NULL,
	"place" integer NOT NULL,
	"student_id" integer,
	"performance_text" text,
	"performance_value" numeric,
	CONSTRAINT "results_event_place" UNIQUE("event_id","place"),
	CONSTRAINT "results_event_house" UNIQUE("event_id","house_id")
);
--> statement-breakpoint
CREATE TABLE "schedule_item_events" (
	"schedule_item_id" integer NOT NULL,
	"event_id" integer NOT NULL,
	CONSTRAINT "schedule_item_events_schedule_item_id_event_id_pk" PRIMARY KEY("schedule_item_id","event_id")
);
--> statement-breakpoint
CREATE TABLE "schedule_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"meet_id" integer NOT NULL,
	"date" date NOT NULL,
	"start_time" time NOT NULL,
	"round" text NOT NULL,
	"venue" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" integer,
	"action" text NOT NULL,
	"entity" text NOT NULL,
	"entity_id" text,
	"before" jsonb,
	"after" jsonb
);
--> statement-breakpoint
CREATE TABLE "extracted_rows" (
	"id" serial PRIMARY KEY NOT NULL,
	"document_id" integer NOT NULL,
	"raw" jsonb NOT NULL,
	"matched_student_id" integer,
	"confidence" real,
	"status" text DEFAULT 'pending' NOT NULL,
	"edited" jsonb
);
--> statement-breakpoint
CREATE TABLE "records" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_def_id" integer NOT NULL,
	"age_group_code" text NOT NULL,
	"gender" text NOT NULL,
	"performance_text" text NOT NULL,
	"performance_value" numeric,
	"holder_name" text NOT NULL,
	"student_id" integer,
	"year" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "source_documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"year" integer,
	"kind" text NOT NULL,
	"file_key" text NOT NULL,
	"uploaded_by" integer NOT NULL,
	"status" text DEFAULT 'uploaded' NOT NULL,
	"model" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "year_summaries" (
	"year" integer NOT NULL,
	"house_id" text NOT NULL,
	"points" integer NOT NULL,
	"position" integer NOT NULL,
	"source" text NOT NULL,
	CONSTRAINT "year_summaries_year_house_id_pk" PRIMARY KEY("year","house_id")
);
--> statement-breakpoint
ALTER TABLE "age_group_grades" ADD CONSTRAINT "age_group_grades_year_academic_years_year_fk" FOREIGN KEY ("year") REFERENCES "public"."academic_years"("year") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "age_group_grades" ADD CONSTRAINT "age_group_grades_grade_code_grades_code_fk" FOREIGN KEY ("grade_code") REFERENCES "public"."grades"("code") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "age_group_grades" ADD CONSTRAINT "age_group_grades_age_group_code_age_groups_code_fk" FOREIGN KEY ("age_group_code") REFERENCES "public"."age_groups"("code") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "house_officials" ADD CONSTRAINT "house_officials_year_academic_years_year_fk" FOREIGN KEY ("year") REFERENCES "public"."academic_years"("year") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "house_officials" ADD CONSTRAINT "house_officials_role_key_house_role_types_key_fk" FOREIGN KEY ("role_key") REFERENCES "public"."house_role_types"("key") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "house_officials" ADD CONSTRAINT "house_officials_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "house_officials" ADD CONSTRAINT "house_officials_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_years" ADD CONSTRAINT "student_years_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_years" ADD CONSTRAINT "student_years_year_academic_years_year_fk" FOREIGN KEY ("year") REFERENCES "public"."academic_years"("year") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_years" ADD CONSTRAINT "student_years_grade_code_grades_code_fk" FOREIGN KEY ("grade_code") REFERENCES "public"."grades"("code") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entries" ADD CONSTRAINT "entries_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entries" ADD CONSTRAINT "entries_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entries" ADD CONSTRAINT "entries_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entries" ADD CONSTRAINT "entries_decided_by_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_meet_id_meets_id_fk" FOREIGN KEY ("meet_id") REFERENCES "public"."meets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_event_def_id_event_defs_id_fk" FOREIGN KEY ("event_def_id") REFERENCES "public"."event_defs"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_age_group_code_age_groups_code_fk" FOREIGN KEY ("age_group_code") REFERENCES "public"."age_groups"("code") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meets" ADD CONSTRAINT "meets_year_academic_years_year_fk" FOREIGN KEY ("year") REFERENCES "public"."academic_years"("year") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "results" ADD CONSTRAINT "results_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "results" ADD CONSTRAINT "results_house_id_houses_id_fk" FOREIGN KEY ("house_id") REFERENCES "public"."houses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "results" ADD CONSTRAINT "results_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "schedule_item_events" ADD CONSTRAINT "schedule_item_events_schedule_item_id_schedule_items_id_fk" FOREIGN KEY ("schedule_item_id") REFERENCES "public"."schedule_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "schedule_item_events" ADD CONSTRAINT "schedule_item_events_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "schedule_items" ADD CONSTRAINT "schedule_items_meet_id_meets_id_fk" FOREIGN KEY ("meet_id") REFERENCES "public"."meets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "extracted_rows" ADD CONSTRAINT "extracted_rows_document_id_source_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."source_documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "extracted_rows" ADD CONSTRAINT "extracted_rows_matched_student_id_students_id_fk" FOREIGN KEY ("matched_student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "records" ADD CONSTRAINT "records_event_def_id_event_defs_id_fk" FOREIGN KEY ("event_def_id") REFERENCES "public"."event_defs"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "records" ADD CONSTRAINT "records_age_group_code_age_groups_code_fk" FOREIGN KEY ("age_group_code") REFERENCES "public"."age_groups"("code") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "records" ADD CONSTRAINT "records_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "source_documents" ADD CONSTRAINT "source_documents_year_academic_years_year_fk" FOREIGN KEY ("year") REFERENCES "public"."academic_years"("year") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "source_documents" ADD CONSTRAINT "source_documents_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "year_summaries" ADD CONSTRAINT "year_summaries_year_academic_years_year_fk" FOREIGN KEY ("year") REFERENCES "public"."academic_years"("year") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "year_summaries" ADD CONSTRAINT "year_summaries_house_id_houses_id_fk" FOREIGN KEY ("house_id") REFERENCES "public"."houses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "academic_years_one_current" ON "academic_years" USING btree ("is_current") WHERE "academic_years"."is_current";--> statement-breakpoint
CREATE UNIQUE INDEX "houses_one_ours" ON "houses" USING btree ("is_ours") WHERE "houses"."is_ours";--> statement-breakpoint
CREATE INDEX "sessions_user" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "students_full_name_trgm" ON "students" USING gin ("full_name" gin_trgm_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_lower" ON "users" USING btree (lower("email"));--> statement-breakpoint
CREATE INDEX "entries_event" ON "entries" USING btree ("event_id");--> statement-breakpoint
CREATE INDEX "events_meet" ON "events" USING btree ("meet_id");--> statement-breakpoint
CREATE INDEX "results_event" ON "results" USING btree ("event_id");--> statement-breakpoint
CREATE INDEX "schedule_items_meet_date" ON "schedule_items" USING btree ("meet_id","date");--> statement-breakpoint
CREATE INDEX "audit_log_at" ON "audit_log" USING btree ("at");