import { describe, expect, it } from "vitest";
import { formatPpgMeeting } from "./ppg-meeting";

describe("PPG meeting display", () => {
  it("shows a placeholder until the editor supplies a valid date", () => {
    for (const value of [undefined, "", "  ", "date to be confirmed", "2027-02-30 18:30", "2027-13-02", "2027-01-14 24:00"]) {
      expect(formatPpgMeeting(value)).toEqual({ label: "Date to be confirmed" });
    }
  });

  it("keeps a Storyblok local date and clock time in London wall time", () => {
    expect(formatPpgMeeting("2027-07-14 18:30")).toEqual({
      label: "Wednesday, 14 July 2027 at 6:30 pm",
      dateTime: "2027-07-14T18:30",
    });
    expect(formatPpgMeeting("2027-01-14 18:30").label).toBe("Thursday, 14 January 2027 at 6:30 pm");
  });

  it("converts explicit UTC timestamps using London daylight saving", () => {
    expect(formatPpgMeeting("2027-07-14T18:30:00Z").label).toBe("Wednesday, 14 July 2027 at 7:30 pm");
    expect(formatPpgMeeting("2027-01-14T18:30:00Z").label).toBe("Thursday, 14 January 2027 at 6:30 pm");
  });

  it("shows only the date when no meeting time is provided", () => {
    expect(formatPpgMeeting("2027-01-14")).toEqual({
      label: "Thursday, 14 January 2027", dateTime: "2027-01-14",
    });
  });
});
