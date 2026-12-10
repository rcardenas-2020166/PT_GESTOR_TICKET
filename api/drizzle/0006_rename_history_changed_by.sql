ALTER TABLE "ticket_status_history" RENAME COLUMN "change_by" TO "changed_by";--> statement-breakpoint
ALTER TABLE "ticket_status_history" DROP CONSTRAINT "ticket_status_history_change_by_user_id_fk";
--> statement-breakpoint
ALTER TABLE "ticket_status_history" ADD CONSTRAINT "ticket_status_history_changed_by_user_id_fk" FOREIGN KEY ("changed_by") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;