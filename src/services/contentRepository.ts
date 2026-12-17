import { CONTACT_INFO, ContactConfiguration } from '../data/contact';
import { CoachProfile, COACHES_PROFILES, getPublishedCoaches } from '../data/coaches';
import { CLUB_EVENTS, ClubEvent, computeEventTemporalState } from '../data/events';
import { FAQ_ITEMS, FaqItem } from '../data/faq';
import { GALLERY_ITEMS, GalleryMediaItem } from '../data/gallery';
import { MEMBERSHIP_PLANS, MembershipPlan } from '../data/memberships';
import {
  CONFIRMED_WEEKLY_SESSIONS,
  SCHEDULE_CONFIRMED,
  STUDIO_DISCIPLINES,
  ScheduleSession,
  StudioDisciplineOverview,
} from '../data/schedule';
import { SERVICES_UNIVERSES, ServiceUniverse } from '../data/services';

/**
 * Decoupled content access layer prepared for future FIT IN CRM / Supabase synchronization
 * while preserving deterministic local fallbacks.
 */
export interface ContentRepository {
  getServices(): ServiceUniverse[];
  getMemberships(): MembershipPlan[];
  getEvents(now?: Date): { event: ClubEvent; computed: ReturnType<typeof computeEventTemporalState> }[];
  getPublishedCoaches(): CoachProfile[];
  getAllCoachDrafts(): CoachProfile[];
  getSchedule(): {
    confirmed: boolean;
    sessions: ScheduleSession[];
    disciplines: StudioDisciplineOverview[];
  };
  getGallery(): GalleryMediaItem[];
  getFaq(): FaqItem[];
  getContact(): ContactConfiguration;
}

export const contentRepository: ContentRepository = {
  getServices: () => SERVICES_UNIVERSES,
  getMemberships: () => MEMBERSHIP_PLANS,
  getEvents: (now = new Date()) =>
    CLUB_EVENTS.filter((e) => e.publicationStatus !== 'draft').map((event) => ({
      event,
      computed: computeEventTemporalState(event, now),
    })),
  getPublishedCoaches: () => getPublishedCoaches(),
  getAllCoachDrafts: () => COACHES_PROFILES,
  getSchedule: () => ({
    confirmed: SCHEDULE_CONFIRMED,
    sessions: CONFIRMED_WEEKLY_SESSIONS,
    disciplines: STUDIO_DISCIPLINES,
  }),
  getGallery: () => GALLERY_ITEMS,
  getFaq: () => FAQ_ITEMS,
  getContact: () => CONTACT_INFO,
};
