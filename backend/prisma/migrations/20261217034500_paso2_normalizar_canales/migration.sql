ALTER TABLE "public"."reserva"
ALTER COLUMN "canal" TYPE TEXT
USING "canal"::TEXT;

DROP TYPE "public"."ReservationChannel";

CREATE TYPE "public"."ReservationChannel" AS ENUM (
  'web',
  'presencial',
  'telefonica',
  'online',
  'telefonico'
);

ALTER TABLE "public"."reserva"
ALTER COLUMN "canal" TYPE "public"."ReservationChannel"
USING (
  CASE "canal"
    WHEN 'telefonica_acento' THEN 'telefonica'
    WHEN 'telefonico' THEN 'telefonica'
    WHEN 'online' THEN 'web'
    ELSE "canal"
  END
)::"public"."ReservationChannel";
