import { StatusError } from "@fusio/db/applications";

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public fields?: Record<string, string>) {
    super(message);
  }
}

const domain: Record<StatusError["code"], [number, string]> = {
  NOT_FOUND: [404, "Not found."],
  FORBIDDEN: [403, "You are not allowed to do this."],
  PROFILE_REQUIRED: [403, "Create a creator profile first."],
  INVALID_TRANSITION: [409, "This change is not allowed from the current state."],
  INCOMPLETE_CAMPAIGN: [422, "Before publishing, add a description of at least 30 characters and the deliverables."],
  AGENCY_NOT_VERIFIED: [403, "Your agency must be verified before publishing."],
  NO_SPOTS: [409, "All creator spots are filled."],
  CAMPAIGN_CLOSED: [409, "This campaign is no longer open."],
  APPLICATION_ALREADY_EXISTS: [409, "You have already applied to this campaign."],
  REAPPLY_NOT_ALLOWED: [409, "You cannot apply to this campaign again."],
  REASON_REQUIRED: [422, "Give a reason."],
  DEADLINE_PASSED: [422, "The deadline is in the past."],
  DATE_IN_PAST: [422, "Choose today or a later date."],
  AGENCY_OWNER: [409, "You own an agency. Close it on your profile page before deleting your account."],
  TERMS_REQUIRED: [422, "Accept the campaign terms to apply."],
  INVITE_INVALID: [404, "This invite link is used, expired or no longer valid."],
  ROLE_TAKEN: [409, "This account already has the other role. Use a different account to be both a creator and an agency."],
  ALREADY_IN_AGENCY: [409, "You already belong to an agency."],
  AGENCY_UNPAID: [409, "Some approved work is not marked as paid. Record those payments before closing."],
  NOT_ELIGIBLE: [403, "Your follower count is outside the range for this campaign."],
  NO_VERIFIED_CREATOR: [404, "No creator with that verified Instagram username. Check the spelling. The creator must have Instagram verified on Fusio."],
  ALREADY_REVIEWED: [409, "You have already reviewed this work."],
  INVALID_PAY_RANGE: [422, "Check the pay: paid and mixed need amounts with maximum at least minimum, and barter takes none."],
  BARTER_DETAILS: [422, "Say what the creator receives."],
  UNKNOWN_CATEGORY: [422, "Choose a category from the list."],
  UNKNOWN_CITY: [422, "Choose a city from the list."],
  PLACES_FULL: [409, "Places are full for now. You can still browse campaigns."],
  QUOTE_REQUIRED: [422, "Enter your quote."],
  CIRCLE_EXISTS: [409, "A circle with this name already exists."],
  PR_ACCOUNT: [409, "This account accepted a legacy PR invite. Use a different account to be a creator or an agency."],
  PR_OWN_ACCOUNT: [409, "This invite needs an account that is not already a creator or in an agency. Creators can request PR access on their own account instead."],
  DUPLICATE_ROW: [409, "This creator is already on the sheet."],
  NOTHING_TO_SEND: [409, "There are no new or changed rows to send."],
  PR_OFF: [409, "PR is off for this campaign."],
  PRICE_CHANGED: [409, "The price has changed. Reload, check it and approve again."],
  GSTIN_REQUIRED: [422, "Enter your GSTIN to add GST."],
  INSTAGRAM_NOT_VERIFIED: [422, "This creator\u2019s Instagram is not verified yet. They must connect or verify Instagram before they can be selected."],
  INSTAGRAM_TAKEN: [409, "This Instagram account is already connected to another Fusio account."],
  PR_ACCESS_ENDED: [403, "PR access for this campaign has ended. It stays open until 7 days after the campaign deadline."],
  APPROVAL_PENDING: [403, "Approval pending \u2014 you can browse, posting unlocks after approval."],
  CIRCLES_NOT_FOR_PR: [403, "Circles are not available for legacy invite-only PR accounts."],
  PR_NOT_APPROVED: [403, "PR access is not approved for this account yet."],
  CIRCLE_REQUIRED: [422, "Choose a circle. PR campaigns can only be posted inside a circle."],
  SHORTLIST_AGENCY_REQUIRED: [422, "Add an agency on Fusio, or an outside agency name and WhatsApp number, before sending."],
  ROW_LOCKED: [409, "This creator is already selected, so the row cannot change."],
};

export function asApiError(error: unknown): ApiError | null {
  if (error instanceof ApiError) return error;
  if (!(error instanceof StatusError)) return null;
  const [status, message] = domain[error.code];
  return new ApiError(status, error.code, message);
}
