import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
} from "../types/application";

export type StatusFilter = "All" | ApplicationStatus;

interface ApplicationFiltersProps {
  search: string;
  status: StatusFilter;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: StatusFilter) => void;
}

function ApplicationFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: ApplicationFiltersProps) {
  return (
    <section className="filter-bar" aria-label="Application filters">
      <label className="search-field">
        <span className="sr-only">Search applications</span>
        <span className="search-icon" aria-hidden="true">
          Search
        </span>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search company, role, or location"
        />
      </label>
      <label className="status-filter">
        <span className="filter-label">Status</span>
        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value as StatusFilter)}
        >
          <option value="All">All statuses</option>
          {APPLICATION_STATUSES.map((applicationStatus) => (
            <option key={applicationStatus} value={applicationStatus}>
              {applicationStatus}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}

export default ApplicationFilters;
