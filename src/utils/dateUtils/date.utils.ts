import moment, { DurationInputArg2 } from "moment";
import {
  expiryRegex,
  unitMap,
  errorMessages,
  dateTimeFormats,
} from "./date.constants";

type DateInput = Date | string | null | undefined;

export default class DateUtils {
  public getExpiryDate(expiry: string): Date {
    const match = expiry.match(expiryRegex);

    if (!match) {
      throw new Error(errorMessages.invalidFormat);
    }

    const value = Number.parseInt(match[1], 10);
    const unitShort = match[2];

    const unit: DurationInputArg2 = unitMap[unitShort];
    if (!unit) {
      throw new Error(errorMessages.invalidUnit);
    }

    return moment().add(value, unit).utc().toDate();
  }

  public momentDateFormatToUtc(date: Date): moment.Moment {
    return moment(date).utc();
  }

  public getCurrentYear() {
    return moment().year();
  }

  public formatDate(date: Date): string {
    return moment(date).format(dateTimeFormats.dateFormat);
  }

  public formatTime(date: Date): string {
    return moment(date).format(dateTimeFormats.timeFormat);
  }

  public hasDatePassed(date: DateInput): boolean {
    if (!date) return false;
    return moment.utc(date).isBefore(moment.utc());
  }

  public isDateUpcoming(date: DateInput): boolean {
    if (!date) return false;
    return moment.utc(date).isSameOrAfter(moment.utc());
  }

  public isToday(date: DateInput): boolean {
    if (!date) return false;
    return moment.utc(date).isSame(moment.utc(), "day");
  }

  public getNowUtc(): moment.Moment {
    return moment.utc();
  }

  public toUtc(date: DateInput): moment.Moment | null {
    if (!date) return null;
    return moment.utc(date);
  }

  public static getCurrentTime(): number {
    return Math.floor(Date.now() / 1000);
  }
}
