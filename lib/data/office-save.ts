"use server";

// Every change the office makes. Each one checks the login here, and the
// database checks again that the person is office staff.
import { refresh, updateTag } from "next/cache";
import { westernDigits } from "../rules/account";
import { parseKwd } from "../rules/money";
import { languageCodes, taskIds } from "../rules/search";
import type { Json } from "./database.types";
import { PUBLIC_DATA_TAG } from "./index";
import { createOfficeClient, getStaff } from "./office";
import type { SaveState } from "./office-types";

const failed: SaveState = { ok: false, reason: "failed" };

type OfficeClient = Awaited<ReturnType<typeof createOfficeClient>>;
type Result = { data: Json | undefined | null; error: { message: string } | null };

async function save(work: (client: OfficeClient) => PromiseLike<unknown>, isPublic = false): Promise<SaveState> {
  if (!(await getStaff())) return failed;
  const { data, error } = (await work(await createOfficeClient())) as Result;
  if (error) {
    console.error("Office change failed:", error.message);
    return failed;
  }
  // The website keeps public data for a minute. This shows the change now.
  if (isPublic) updateTag(PUBLIC_DATA_TAG);
  refresh();
  const answer = data as { ok?: boolean; reason?: string } | null | undefined;
  return answer?.ok === false ? { ok: false, reason: answer.reason } : { ok: true };
}

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const digits = (form: FormData, name: string) => westernDigits(text(form, name));

export async function saveOvertime(id: string, date: string, hours: number): Promise<SaveState> {
  if (!Number.isInteger(hours)) return { ok: false, reason: "wrong-hours" };
  return save((client) => client.rpc("office_save_overtime", { p_id: id, p_date: date, p_hours: hours }));
}

export async function markAbsent(id: string, from: string): Promise<SaveState> {
  return save((client) => client.rpc("office_mark_absent", { p_id: id, p_from: from }));
}

export async function cancelForCustomer(id: string): Promise<SaveState> {
  return save((client) => client.rpc("office_cancel_booking", { p_id: id }));
}

export async function decideId(customerId: string, status: "approved" | "rejected", reason: string): Promise<SaveState> {
  return save((client) =>
    client.rpc("office_decide_id", { p_customer: customerId, p_status: status, p_reason: reason }),
  );
}

export async function hideReview(id: string, hidden: boolean): Promise<SaveState> {
  return save((client) => client.rpc("office_hide_review", { p_id: id, p_hidden: hidden }), true);
}

export async function setDayOff(butlerId: string, date: string, off: boolean, reason: string): Promise<SaveState> {
  return save(
    (client) => client.rpc("office_set_day_off", { p_butler: butlerId, p_date: date, p_off: off, p_reason: reason }),
    true,
  );
}

const PHOTO_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const PHOTO_MAX_BYTES = 3 * 1024 * 1024;

export async function saveButler(_previous: SaveState, form: FormData): Promise<SaveState> {
  const languages = languageCodes.filter((code) => form.getAll("languages").includes(code));
  const tasks = taskIds.filter((id) => form.getAll("tasks").includes(id));
  const phone = digits(form, "phone");
  const years = Number(digits(form, "years") || NaN);
  const plate = text(form, "plate");
  const gender = text(form, "gender");
  if (!text(form, "nameEn") || !text(form, "nameAr") || languages.length === 0 || tasks.length === 0) return failed;
  if (!["man", "woman"].includes(gender) || !Number.isInteger(years) || years > 60) return failed;
  if (phone && !/^\d{8}$/.test(phone)) return failed;
  if (tasks.includes("driving") && !plate) return { ok: false, reason: "no-car" };

  const photo = form.get("photo");
  const hasPhoto = photo instanceof File && photo.size > 0;
  if (hasPhoto && (!PHOTO_TYPES[photo.type] || photo.size > PHOTO_MAX_BYTES)) return failed;

  return save(async (client) => {
    let photoPath: string | null = null;
    if (hasPhoto) {
      photoPath = `${crypto.randomUUID()}.${PHOTO_TYPES[photo.type]}`;
      const upload = await client.storage.from("butler-photos").upload(photoPath, photo, { contentType: photo.type });
      if (upload.error) return { data: null, error: upload.error };
    }
    const id = text(form, "id");
    const { error } = await client.rpc("office_save_butler", {
      // Empty for a new butler. The generated types do not say this is allowed.
      p_id: (id || null) as string,
      p: {
        nameEn: text(form, "nameEn"),
        nameAr: text(form, "nameAr"),
        bioEn: text(form, "bioEn"),
        bioAr: text(form, "bioAr"),
        gender,
        languages,
        taskIds: tasks,
        years,
        phone,
        plate,
        insuranceEndsOn: text(form, "insurance"),
        active: form.get("active") === "on",
        photo: photoPath,
      },
    });
    return { data: null, error };
  }, true);
}

export async function saveSettings(_previous: SaveState, form: FormData): Promise<SaveState> {
  const price = (name: string) => parseKwd(digits(form, name));
  const count = (name: string) => (/^\d{1,4}$/.test(digits(form, name)) ? Number(digits(form, name)) : null);
  const startTimes = digits(form, "startTimes").split(/[\s,،]+/).filter(Boolean);
  const officePhone = digits(form, "officePhone");
  const numbers = {
    dayPriceFils: price("day"),
    weekPriceFils: price("week"),
    overtimeHourFils: price("overtime"),
    maxDaysAhead: count("maxDaysAhead"),
    minHoursBeforeStart: count("minHours"),
    freeCancelHours: count("freeCancel"),
    holdMinutes: count("hold"),
  };
  if (Object.values(numbers).includes(null)) return failed;
  // A visit takes 8 hours, so it must start by 15:00 to end by 23:00.
  if (startTimes.length === 0 || !startTimes.every((time) => /^(0\d|1[0-5]):[0-5]\d$/.test(time))) return failed;
  if (officePhone && !/^\d{8}$/.test(officePhone)) return failed;
  const tasks = taskIds.map((id) => ({ id, en: text(form, `${id}-en`), ar: text(form, `${id}-ar`) }));
  if (tasks.some((task) => !task.en || !task.ar)) return failed;

  return save(
    (client) =>
      client.rpc("office_save_settings", {
        p: { ...numbers, startTimes: [...new Set(startTimes)], officePhone, pricesAreSamples: form.get("samples") === "on", tasks },
      }),
    true,
  );
}
