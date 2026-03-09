import { DurationInputArg2 } from "moment";

export const expiryRegex = /^(\d+)([smhd])$/;

export const unitMap: Record<string, DurationInputArg2> = {
  s: "seconds",
  m: "minutes",
  h: "hours",
  d: "days",
};

export const errorMessages = {
  invalidFormat: "Invalid expiry format. Use like '10s', '5m', '2h', '1d'.",
  invalidUnit: "Invalid unit in expiry string.",
};

export const dateTimeFormats = {
  dateFormat: "D MMMM YYYY",
  timeFormat: "h:mm A",
};
