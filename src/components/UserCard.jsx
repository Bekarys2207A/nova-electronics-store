import { ArrowUpRight, Building2, Mail, Phone } from "lucide-react";
import { Link } from "react-router-dom";

export function isValidUser(user) {
  return Boolean(
    user &&
    Number.isInteger(user.id) &&
    user.id > 0 &&
    [
      user.name,
      user.username,
      user.email,
      user.phone,
      user.company?.name,
    ].every((value) => typeof value === "string" && value.trim().length > 0),
  );
}

export function userInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function UserCard({ user }) {
  return (
    <article className="users-card">
      <div className="users-card-top">
        <span
          className={`users-avatar users-avatar--${user.id % 4}`}
          aria-hidden="true"
        >
          {userInitials(user.name)}
        </span>
        <span className="users-id">#{String(user.id).padStart(2, "0")}</span>
      </div>
      <h2>{user.name}</h2>
      <p className="users-username">@{user.username}</p>
      <dl className="users-contact-list">
        <div>
          <dt>
            <Mail size={15} aria-hidden="true" />
            <span className="sr-only">Email</span>
          </dt>
          <dd>{user.email}</dd>
        </div>
        <div>
          <dt>
            <Phone size={15} aria-hidden="true" />
            <span className="sr-only">Телефон</span>
          </dt>
          <dd>{user.phone}</dd>
        </div>
        <div>
          <dt>
            <Building2 size={15} aria-hidden="true" />
            <span className="sr-only">Компания</span>
          </dt>
          <dd>{user.company.name}</dd>
        </div>
      </dl>
      <Link
        className="users-card-link"
        to={`/users/${user.id}`}
        aria-label={`Открыть профиль: ${user.name}`}
      >
        Профиль и публикации <ArrowUpRight size={17} aria-hidden="true" />
      </Link>
    </article>
  );
}
