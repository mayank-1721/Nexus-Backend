import moment from "moment";
import { expiryRegex, unitMap, errorMessages, dateTimeFormats, } from "./date.constants.js";
export default class DateUtils {
    getExpiryDate(expiry) {
        const match = expiry.match(expiryRegex);
        if (!match) {
            throw new Error(errorMessages.invalidFormat);
        }
        const value = Number.parseInt(match[1], 10);
        const unitShort = match[2];
        const unit = unitMap[unitShort];
        if (!unit) {
            throw new Error(errorMessages.invalidUnit);
        }
        return moment().add(value, unit).utc().toDate();
    }
    momentDateFormatToUtc(date) {
        return moment(date).utc();
    }
    getCurrentYear() {
        return moment().year();
    }
    formatDate(date) {
        return moment(date).format(dateTimeFormats.dateFormat);
    }
    formatTime(date) {
        return moment(date).format(dateTimeFormats.timeFormat);
    }
    hasDatePassed(date) {
        if (!date)
            return false;
        return moment.utc(date).isBefore(moment.utc());
    }
    isDateUpcoming(date) {
        if (!date)
            return false;
        return moment.utc(date).isSameOrAfter(moment.utc());
    }
    isToday(date) {
        if (!date)
            return false;
        return moment.utc(date).isSame(moment.utc(), "day");
    }
    getNowUtc() {
        return moment.utc();
    }
    toUtc(date) {
        if (!date)
            return null;
        return moment.utc(date);
    }
    static getCurrentTime() {
        return Math.floor(Date.now() / 1000);
    }
}
