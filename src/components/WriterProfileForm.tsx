"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Database, WriterGender } from "@/lib/supabase/database";
import { createClient } from "@/lib/supabase/client";

type WriterProfile = Pick<
  Database["public"]["Tables"]["profiles"]["Row"],
  | "full_name"
  | "address"
  | "birth_place"
  | "birth_date"
  | "gender"
  | "professional_title"
  | "affiliation"
  | "contact_email"
  | "bio"
  | "phone"
  | "avatar_path"
>;

type Props = {
  profile: WriterProfile;
  email: string;
  avatarUrl: string;
  avatarError: boolean;
  labels: Dictionary["workspace"];
};

const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const imageExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
const maxImageSize = 5 * 1024 * 1024;
const profileImageBucket = "nomina-user-profiles";
const genderOptions: WriterGender[] = ["female", "male", "other", "prefer_not_to_say"];

export function WriterProfileForm({ profile, email, avatarUrl, avatarError, labels }: Props) {
  const router = useRouter();
  const [savedProfile, setSavedProfile] = useState(profile);
  const [avatarPath, setAvatarPath] = useState(profile.avatar_path ?? "");
  const [savedAvatarPath, setSavedAvatarPath] = useState(profile.avatar_path ?? "");
  const [avatarPreview, setAvatarPreview] = useState(avatarUrl);
  const [savedAvatarPreview, setSavedAvatarPreview] = useState(avatarUrl);
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState(avatarError ? labels.photoPreviewError : "");
  const [success, setSuccess] = useState("");

  const displayName = savedProfile.full_name?.trim() || labels.profileNameFallback;
  const displayTitle = savedProfile.professional_title?.trim() || labels.profileRoleFallback;
  const initials = savedProfile.full_name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase() || "N";

  useEffect(() => {
    return () => {
      if (avatarPreview.startsWith("blob:")) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  async function uploadPhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    setPhotoError("");
    setError("");
    setSuccess("");
    if (!allowedImageTypes.has(file.type) || file.size > maxImageSize) {
      setPhotoError(labels.photoInvalid);
      return;
    }

    setIsUploading(true);
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) {
        console.error("Could not verify the user before uploading a profile photo.", userError);
        setPhotoError(labels.photoUploadError);
        return;
      }
      if (!user) {
        setPhotoError(labels.photoUploadError);
        return;
      }

      const path = `${user.id}/${crypto.randomUUID()}.${imageExtensions[file.type]}`;
      const { data, error: uploadError } = await supabase.storage
        .from(profileImageBucket)
        .upload(path, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });
      if (uploadError) {
        console.error("Could not upload the writer profile photo.", uploadError);
        const message = uploadError.message.toLowerCase();
        if (uploadError.statusCode === "404" || message.includes("bucket")) {
          setPhotoError(labels.photoStorageSetup);
        } else if (
          uploadError.statusCode === "403" ||
          message.includes("row-level security") ||
          message.includes("not authorized")
        ) {
          setPhotoError(labels.photoPermissionError);
        } else {
          setPhotoError(labels.photoUploadError);
        }
        return;
      }

      const previousPath = avatarPath;
      const previewUrl = URL.createObjectURL(file);
      setAvatarPath(data.path);
      setAvatarPreview(previewUrl);

      if (previousPath && previousPath !== savedAvatarPath) {
        const { error: removeError } = await supabase.storage
          .from(profileImageBucket)
          .remove([previousPath]);
        if (removeError) {
          console.error("Could not remove a replaced profile photo.", removeError);
          setPhotoError(labels.photoRemoveError);
        }
      }
    } catch (uploadError) {
      console.error("Unexpected error while uploading a writer profile photo.", uploadError);
      setPhotoError(labels.photoUploadError);
    } finally {
      setIsUploading(false);
    }
  }

  async function removePhoto() {
    setPhotoError("");
    setError("");
    setSuccess("");
    if (avatarPath && avatarPath !== savedAvatarPath) {
      setIsRemoving(true);
      try {
        const supabase = createClient();
        const { error: removeError } = await supabase.storage
          .from(profileImageBucket)
          .remove([avatarPath]);
        if (removeError) {
          console.error("Could not remove the pending profile photo.", removeError);
          setPhotoError(labels.photoRemoveError);
          return;
        }
      } catch (removeError) {
        console.error("Unexpected error while removing a profile photo.", removeError);
        setPhotoError(labels.photoRemoveError);
        return;
      } finally {
        setIsRemoving(false);
      }
    }
    setAvatarPath("");
    setAvatarPreview("");
  }

  async function discardChanges() {
    setError("");
    setPhotoError("");
    setSuccess("");

    if (avatarPath && avatarPath !== savedAvatarPath) {
      setIsRemoving(true);
      try {
        const supabase = createClient();
        const { error: removeError } = await supabase.storage
          .from(profileImageBucket)
          .remove([avatarPath]);
        if (removeError) {
          console.error("Could not remove the discarded profile photo.", removeError);
          setPhotoError(labels.photoRemoveError);
          return;
        }
      } catch (removeError) {
        console.error("Unexpected error while discarding a profile photo.", removeError);
        setPhotoError(labels.photoRemoveError);
        return;
      } finally {
        setIsRemoving(false);
      }
    }

    setAvatarPath(savedAvatarPath);
    setAvatarPreview(savedAvatarPreview);
    setIsEditing(false);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError("");
    setPhotoError("");
    setSuccess("");

    const formData = new FormData(form);
    const fullName = String(formData.get("full_name") ?? "").trim();
    const contactEmail = String(formData.get("contact_email") ?? "").trim();
    const address = String(formData.get("address") ?? "").trim();
    const birthPlace = String(formData.get("birth_place") ?? "").trim();
    const birthDate = String(formData.get("birth_date") ?? "");
    const genderValue = String(formData.get("gender") ?? "");
    const gender = genderOptions.find((option) => option === genderValue);
    if (
      !fullName
      || !contactEmail
      || !address
      || !birthPlace
      || !birthDate
      || !gender
      || birthDate > new Date().toISOString().slice(0, 10)
    ) {
      setError(labels.profileRequiredError);
      return;
    }

    setIsSaving(true);

    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) {
        console.error("Could not verify the user before saving their profile.", userError);
        setError(labels.profileSaveError);
        return;
      }
      if (!user) {
        setError(labels.profileSaveError);
        return;
      }

      const nextProfile: WriterProfile = {
        full_name: fullName,
        address,
        birth_place: birthPlace,
        birth_date: birthDate,
        gender,
        professional_title: String(formData.get("professional_title") ?? "").trim() || null,
        affiliation: String(formData.get("affiliation") ?? "").trim() || null,
        contact_email: contactEmail,
        bio: String(formData.get("bio") ?? "").trim() || null,
        phone: String(formData.get("phone") ?? "").trim() || null,
        avatar_path: avatarPath || null,
      };
      const { error: updateError } = await supabase
        .from("profiles")
        .update(nextProfile)
        .eq("id", user.id);
      if (updateError) {
        console.error("Could not save the writer profile.", updateError);
        setError(labels.profileSaveError);
        return;
      }

      if (savedAvatarPath && savedAvatarPath !== avatarPath) {
        const { error: removeError } = await supabase.storage
          .from(profileImageBucket)
          .remove([savedAvatarPath]);
        if (removeError) {
          console.error("Could not remove the previous saved profile photo.", removeError);
          setPhotoError(labels.photoRemoveError);
        }
      }

      let nextAvatarPreview = "";
      if (avatarPath) {
        const { data: signedPhoto, error: signedPhotoError } = await supabase.storage
          .from(profileImageBucket)
          .createSignedUrl(avatarPath, 3600);
        if (signedPhotoError) {
          console.error("Could not create a signed URL for the saved profile photo.", signedPhotoError);
          setPhotoError(labels.photoPreviewError);
        } else {
          nextAvatarPreview = signedPhoto.signedUrl;
        }
      }

      setSavedProfile(nextProfile);
      setSavedAvatarPath(avatarPath);
      setAvatarPreview(nextAvatarPreview);
      setSavedAvatarPreview(nextAvatarPreview);
      setSuccess(labels.profileSaved);
      setIsEditing(false);
      router.refresh();
    } catch (saveError) {
      console.error("Unexpected error while saving the writer profile.", saveError);
      setError(labels.profileSaveError);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="workspace-profile" aria-labelledby="writer-profile-heading">
      <div className="workspace-profile__heading">
        <div>
          <h2 id="writer-profile-heading">{labels.profileHeading}</h2>
          <p>{labels.profileLead}</p>
        </div>
      </div>

      {isEditing ? (
        <form className="workspace-profile__editor" onSubmit={saveProfile}>
          <div className="workspace-profile__layout">
            <div className="workspace-profile__photo">
              {avatarPreview ? (
                <img src={avatarPreview} alt={displayName} />
              ) : (
                <div className="workspace-profile__photo-placeholder" aria-hidden="true">
                  {initials}
                </div>
              )}
              <div className="workspace-profile__photo-actions">
                <input
                  id="writer-profile-photo"
                  className="portal-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  disabled={isUploading || isRemoving || isSaving}
                  onChange={(change) => void uploadPhoto(change)}
                />
                <label className="workspace__action workspace__action--secondary" htmlFor="writer-profile-photo">
                  {labels.uploadPhoto}
                </label>
                {avatarPreview ? (
                  <button
                    className="workspace__action workspace__action--secondary"
                    type="button"
                    disabled={isUploading || isRemoving || isSaving}
                    onClick={() => void removePhoto()}
                  >
                    {labels.removePhoto}
                  </button>
                ) : null}
              </div>
              <small>{labels.profilePhotoHint}</small>
              {isUploading ? <p role="status">{labels.photoUploading}</p> : null}
              {photoError ? <p className="portal-message portal-message--error" role="alert">{photoError}</p> : null}
            </div>

            <div className="workspace-profile__fields">
              <p className="portal-form__required-note">{labels.requiredFieldsHint}</p>
              <section className="workspace-profile__group" aria-labelledby="writer-profile-details">
                <h3 id="writer-profile-details">{labels.profileDetails}</h3>
                <div className="workspace-profile__field-grid">
                  <label className="portal-field">
                    <span>{labels.fullName} <span className="portal-required" aria-hidden="true">*</span></span>
                    <input
                      name="full_name"
                      type="text"
                      defaultValue={savedProfile.full_name ?? ""}
                      maxLength={120}
                      autoComplete="name"
                      required
                    />
                    <small>{labels.fullNameHint}</small>
                  </label>

                  <label className="portal-field">
                    <span>{labels.professionalTitle}</span>
                    <input
                      name="professional_title"
                      type="text"
                      defaultValue={savedProfile.professional_title ?? ""}
                      maxLength={120}
                      autoComplete="organization-title"
                    />
                  </label>

                  <label className="portal-field workspace-profile__field-wide">
                    <span>{labels.affiliation}</span>
                    <input
                      name="affiliation"
                      type="text"
                      defaultValue={savedProfile.affiliation ?? ""}
                      maxLength={160}
                      autoComplete="organization"
                    />
                  </label>
                </div>
              </section>

              <section className="workspace-profile__group" aria-labelledby="writer-profile-personal">
                <h3 id="writer-profile-personal">{labels.personalDetails}</h3>
                <div className="workspace-profile__field-grid">
                  <label className="portal-field workspace-profile__field-wide">
                    <span>{labels.address} <span className="portal-required" aria-hidden="true">*</span></span>
                    <textarea
                      name="address"
                      defaultValue={savedProfile.address ?? ""}
                      maxLength={500}
                      rows={3}
                      autoComplete="street-address"
                      required
                    />
                    <small>{labels.addressHint}</small>
                  </label>

                  <label className="portal-field">
                    <span>{labels.birthPlace} <span className="portal-required" aria-hidden="true">*</span></span>
                    <input
                      name="birth_place"
                      type="text"
                      defaultValue={savedProfile.birth_place ?? ""}
                      maxLength={120}
                      required
                    />
                    <small>{labels.birthPlaceHint}</small>
                  </label>

                  <label className="portal-field">
                    <span>{labels.birthDate} <span className="portal-required" aria-hidden="true">*</span></span>
                    <input
                      name="birth_date"
                      type="date"
                      defaultValue={savedProfile.birth_date ?? ""}
                      max={new Date().toISOString().slice(0, 10)}
                      required
                    />
                    <small>{labels.birthDateHint}</small>
                  </label>

                  <label className="portal-field">
                    <span>{labels.gender} <span className="portal-required" aria-hidden="true">*</span></span>
                    <select name="gender" defaultValue={savedProfile.gender ?? ""} required>
                      <option value="" disabled>{labels.selectGender}</option>
                      <option value="female">{labels.genderFemale}</option>
                      <option value="male">{labels.genderMale}</option>
                      <option value="other">{labels.genderOther}</option>
                      <option value="prefer_not_to_say">{labels.genderPreferNotToSay}</option>
                    </select>
                  </label>
                </div>
              </section>

              <section className="workspace-profile__group" aria-labelledby="writer-profile-contact">
                <h3 id="writer-profile-contact">{labels.contactDetails}</h3>
                <div className="workspace-profile__field-grid">
                  <label className="portal-field">
                    <span>{labels.email} <span className="portal-required" aria-hidden="true">*</span></span>
                    <input
                      name="contact_email"
                      type="email"
                      defaultValue={savedProfile.contact_email ?? email}
                      maxLength={254}
                      autoComplete="email"
                      required
                    />
                    <small>{labels.emailHint}</small>
                  </label>

                  <label className="portal-field">
                    <span>{labels.phone}</span>
                    <input
                      name="phone"
                      type="tel"
                      defaultValue={savedProfile.phone ?? ""}
                      maxLength={40}
                      autoComplete="tel"
                    />
                    <small>{labels.phoneHint}</small>
                  </label>

                  <label className="portal-field workspace-profile__field-wide">
                    <span>{labels.accountEmail}</span>
                    <input type="email" value={email} readOnly autoComplete="username" />
                    <small>{labels.accountEmailHint}</small>
                  </label>
                </div>
              </section>

              <label className="portal-field workspace-profile__bio">
                <span>{labels.bio}</span>
                <textarea name="bio" defaultValue={savedProfile.bio ?? ""} maxLength={2000} rows={5} />
                <small>{labels.bioHint}</small>
              </label>
            </div>
          </div>

          <div className="workspace-profile__footer">
            <div className="workspace-profile__feedback" aria-live="polite">
              {error ? <p className="portal-message portal-message--error" role="alert">{error}</p> : null}
            </div>
            <div className="workspace-profile__actions">
              <button
                className="workspace__action workspace__action--secondary"
                type="button"
                disabled={isSaving || isUploading || isRemoving}
                onClick={() => void discardChanges()}
              >
                {labels.discardChanges}
              </button>
              <button className="workspace__action" type="submit" disabled={isSaving || isUploading || isRemoving}>
                {isSaving ? labels.profileSaving : labels.profileSave}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="workspace-profile__summary">
          <div className="workspace-profile__identity">
            {avatarPreview ? (
              <img className="workspace-profile__summary-avatar" src={avatarPreview} alt={displayName} />
            ) : (
              <div className="workspace-profile__summary-avatar workspace-profile__summary-avatar--fallback" aria-hidden="true">
                {initials}
              </div>
            )}
            <div className="workspace-profile__identity-copy">
              <h3>{displayName}</h3>
              <p>{displayTitle}</p>
              {savedProfile.affiliation ? <span>{savedProfile.affiliation}</span> : null}
            </div>
          </div>
          <button
            className="workspace__action workspace__action--secondary"
            type="button"
            onClick={() => {
              setError("");
              setSuccess("");
              setIsEditing(true);
            }}
          >
            {labels.editProfile}
          </button>
        </div>
      )}
      {!isEditing && photoError ? <p className="portal-message portal-message--error" role="alert">{photoError}</p> : null}
      {!isEditing && success ? <p className="portal-message" role="status">{success}</p> : null}
    </section>
  );
}
