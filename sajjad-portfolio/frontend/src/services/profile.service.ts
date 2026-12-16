
import api from "./api";
import type { Profile, ProfileResponse } from "../types/profile";

export interface UpdateProfilePayload {
  nameFa: string;
  nameEn: string;
  titleFa: string;
  titleEn: string;
  bioFa: string;
  bioEn: string;

  email?: string | null;
  phone?: string | null;
  location?: string | null;

  github?: string | null;
  linkedin?: string | null;
  instagram?: string | null;

  aboutLabelFa?: string;
  aboutLabelEn?: string;

  aboutItem1Fa?: string;
  aboutItem1En?: string;

  aboutItem2Fa?: string;
  aboutItem2En?: string;

  aboutItem3Fa?: string;
  aboutItem3En?: string;

  aboutTaglineFa?: string;
  aboutTaglineEn?: string;

  aboutButtonFa?: string;
  aboutButtonEn?: string;

  moreAboutTitleFa?: string;
  moreAboutTitleEn?: string;
  
  moreAboutIntroFa?: string;
  moreAboutIntroEn?: string;
  
  moreAboutContentFa?: string;
  moreAboutContentEn?: string;
}

export async function getProfile(): Promise<Profile | null> {
  const response = await api.get<ProfileResponse>("/profile");
  return response.data.data;
}

export async function updateProfile(
  payload: UpdateProfilePayload
): Promise<Profile> {
  const textValues = Object.values(payload).filter(
    (value) => value !== null && value !== undefined
  );

  if (
    textValues.some(
      (value) =>
        typeof value !== "string" || value.length > 10000
    ) ||
    !payload.nameFa.trim() ||
    !payload.nameEn.trim() ||
    !payload.titleFa.trim() ||
    !payload.titleEn.trim()
  ) {
    throw new Error("اطلاعات پروفایل نامعتبر است.");
  }
const email = payload.email?.trim() ?? "";

if (
  email &&
  (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  )
) {
  throw new Error("آدرس ایمیل معتبر نیست.");
}

const socialUrls = [
  payload.github,
  payload.linkedin,
  payload.instagram,
].filter((value) => value?.trim());

for (const value of socialUrls) {
  try {
    const url = new URL(value!);

    if (
      url.protocol !== "https:" ||
      !url.hostname ||
      url.username ||
      url.password
    ) {
      throw new Error();
    }
  } catch {
    throw new Error("لینک شبکه اجتماعی معتبر نیست.");
  }
}
  const response = await api.put<{
    success: boolean;
    message: string;
    data: Profile;
  }>("/profile", payload);

  return response.data.data;
}
