import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  RefreshCw,
  Search,
  SearchX,
  Users,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Container } from "../components/ui.jsx";
import UserList from "../components/UserList.jsx";
import { isValidUser } from "../components/UserCard.jsx";
import useFetch from "../hooks/useFetch.js";
import useDebounce from "../hooks/useDebounce.js";
import "../styles/users.css";

import { USERS_API_URL } from "../services/api.js";
export { USERS_API_URL } from "../services/api.js";

export default function UsersPage() {
  const { data, loading, error, refetch } = useFetch(USERS_API_URL);
  const [search, setSearch] = useState("");
  const [company, setCompany] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const validData = Array.isArray(data) && data.every(isValidUser);
  const users = validData ? data : [];
  const companies = [...new Set(users.map((user) => user.company.name))].sort();
  const query = debouncedSearch.trim().toLocaleLowerCase();
  const filteredUsers = users.filter(
    (user) =>
      user.name.toLocaleLowerCase().includes(query) &&
      (!company || user.company.name === company),
  );
  const displayError =
    error ||
    (!loading && !validData
      ? "Сервис вернул некорректный список пользователей. Повторите запрос."
      : null);
  const searching = search !== debouncedSearch;

  function clearSearch() {
    setSearch("");
    setCompany("");
  }

  return (
    <Container className="users-page">
      <Link className="users-back" to="/labs">
        <ArrowLeft size={15} /> Все лабораторные
      </Link>
      <section className="users-hero">
        <div>
          <span className="users-eyebrow">
            ЛАБОРАТОРНАЯ №10 · ЛЮДИ И КОМПАНИИ
          </span>
          <h1>
            Знакомства начинаются
            <br />
            <span>с одного имени.</span>
          </h1>
          <p>
            Найди нужного человека, узнай о его компании и прочитай последние
            публикации.
          </p>
        </div>
        <div className="users-hero-art" aria-hidden="true">
          <div className="users-orbit users-orbit--one" />
          <div className="users-orbit users-orbit--two" />
          <span className="users-orbit-avatar users-orbit-avatar--one">LG</span>
          <span className="users-orbit-avatar users-orbit-avatar--two">EH</span>
          <span className="users-orbit-avatar users-orbit-avatar--three">
            CD
          </span>
          <div className="users-hero-art-label">
            <Users size={17} /> Люди. Идеи. Связи.
          </div>
          <ArrowUpRight className="users-art-arrow" size={42} />
        </div>
      </section>

      <div className="users-summary">
        <div>
          <Users size={19} />
          <p>
            <strong>{loading || displayError ? "—" : users.length}</strong>
            <span>пользователей</span>
          </p>
        </div>
        <div>
          <Building2 size={19} />
          <p>
            <strong>{loading || displayError ? "—" : companies.length}</strong>
            <span>компаний</span>
          </p>
        </div>
        <p className="users-source">
          Демонстрационные данные
          <br />
          <a
            href="https://jsonplaceholder.typicode.com/"
            target="_blank"
            rel="noreferrer"
          >
            JSONPlaceholder <ArrowUpRight size={13} />
          </a>
        </p>
      </div>

      <section
        className="users-directory"
        aria-labelledby="users-directory-heading"
      >
        <div className="users-section-heading">
          <div>
            <span className="users-eyebrow">КАТАЛОГ ПОЛЬЗОВАТЕЛЕЙ</span>
            <h2 id="users-directory-heading">Найди своего человека.</h2>
          </div>
          <button
            type="button"
            className="users-refresh"
            onClick={refetch}
            disabled={loading}
          >
            <RefreshCw size={16} aria-hidden="true" /> Повторить запрос
          </button>
        </div>
        <div className="users-toolbar">
          <div className="users-search">
            <label className="sr-only" htmlFor="users-search">
              Поиск пользователей по имени
            </label>
            <Search size={18} aria-hidden="true" />
            <input
              id="users-search"
              type="search"
              placeholder="Введите имя пользователя"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="users-company-filter">
            <label className="sr-only" htmlFor="users-company">
              Компания
            </label>
            <Building2 size={17} aria-hidden="true" />
            <select
              id="users-company"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
            >
              <option value="">Все компании</option>
              {companies.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <button type="button" className="users-clear" onClick={clearSearch}>
            <X size={15} aria-hidden="true" /> Очистить поиск
          </button>
        </div>
        {!loading && !displayError && (
          <div className="users-results-caption" role="status">
            {searching
              ? "Обновляем результаты поиска…"
              : `Найдено: ${filteredUsers.length}`}
          </div>
        )}
        {loading ? (
          <div className="users-state" role="status">
            <RefreshCw className="users-loading-icon" size={26} />
            <h3>Загрузка...</h3>
            <p>Получаем пользователей. Ещё немного.</p>
          </div>
        ) : displayError ? (
          <div className="users-state users-state--error" role="alert">
            <h3>Не удалось открыть каталог</h3>
            <p>{displayError}</p>
            <p>Нажми «Повторить запрос», чтобы попробовать снова.</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="users-state">
            <SearchX size={30} />
            <h3>Пользователи не найдены</h3>
            <p>Попробуй другое имя или очисти поиск и фильтр компании.</p>
          </div>
        ) : (
          <UserList users={filteredUsers} />
        )}
      </section>
    </Container>
  );
}
