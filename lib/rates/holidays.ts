import Holidays from "date-holidays";
import { isBusinessDate, type BusinessDate } from "@/lib/core/dates";

const colombia = new Holidays("CO");

// AD-8: the holiday set lib/core/calendar takes, date-holidays' Colombian public holidays with
// no owner overrides (Release 1). It spans the year before and the year after, so a date shifted
// across New Year still meets that year's holidays.
export function colombianHolidays(year: number): ReadonlySet<BusinessDate> {
  return new Set(
    [year - 1, year, year + 1].flatMap((each) =>
      colombia
        .getHolidays(each)
        .filter((holiday) => holiday.type === "public")
        // date is the local "yyyy-mm-dd hh:mm:ss" of the holiday's start.
        .map((holiday) => holiday.date.slice(0, 10))
        .filter(isBusinessDate),
    ),
  );
}
