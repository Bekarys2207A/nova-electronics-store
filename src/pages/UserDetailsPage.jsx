import {
  ArrowLeft,
  Building2,
  FileText,
  Mail,
  Phone,
  RefreshCw,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Container } from "../components/ui.jsx";
import { isValidUser, userInitials } from "../components/UserCard.jsx";
import useFetch from "../hooks/useFetch.js";
import { userUrl, userPostsUrl } from "../services/api.js";
import "../styles/users.css";

export default function UserDetailsPage() {
  const { id } = useParams();
  const validId =
    /^[1-9]\d*$/.test(id || "") && Number.isSafeInteger(Number(id));
  const userRequest = useFetch(validId ? userUrl(id) : null);
  const postsRequest = useFetch(validId ? userPostsUrl(id) : null);
  const user = userRequest.data;
  const validUser = isValidUser(user) && user.id === Number(id);
  const validPosts =
    Array.isArray(postsRequest.data) &&
    postsRequest.data.every(
      (post) =>
        post &&
        Number.isInteger(post.id) &&
        post.userId === Number(id) &&
        typeof post.title === "string" &&
        typeof post.body === "string",
    );
  const userError = !validId
    ? "Проверь адрес: идентификатор пользователя должен быть положительным целым числом."
    : userRequest.error ||
      (!userRequest.loading && !validUser
        ? "Пользователь не найден или сервис вернул некорректные данные."
        : null);
  const postsError =
    postsRequest.error ||
    (!postsRequest.loading && !validPosts
      ? "Сервис вернул некорректные публикации. Повторите запрос."
      : null);

  return (
    <Container className="users-page users-details-page">
      <Link className="users-back" to="/users">
        <ArrowLeft size={16} /> Назад
      </Link>
      {userRequest.loading ? (
        <div className="users-state" role="status">
          <RefreshCw className="users-loading-icon" size={27} />
          <h1>Загрузка...</h1>
          <p>Открываем профиль пользователя.</p>
        </div>
      ) : userError ? (
        <div className="users-state users-state--error" role="alert">
          <h1>Не удалось открыть профиль</h1>
          <p>{userError}</p>
          {validId && (
            <button
              type="button"
              className="users-refresh"
              onClick={userRequest.refetch}
            >
              <RefreshCw size={16} /> Повторить запрос
            </button>
          )}
        </div>
      ) : (
        <>
          <section className="users-profile" aria-label="Профиль пользователя">
            <div className="users-profile-intro">
              <span className="users-eyebrow">
                ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ · #{String(user.id).padStart(2, "0")}
              </span>
              <span
                className={`users-avatar users-profile-avatar users-avatar--${user.id % 4}`}
                aria-hidden="true"
              >
                {userInitials(user.name)}
              </span>
              <h1>{user.name}</h1>
              <p>@{user.username}</p>
            </div>
            <dl className="users-profile-contacts">
              <div>
                <dt>
                  <Building2 size={19} /> Компания
                </dt>
                <dd>{user.company.name}</dd>
              </div>
              <div>
                <dt>
                  <Mail size={19} /> Email
                </dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>
                  <Phone size={19} /> Телефон
                </dt>
                <dd>{user.phone}</dd>
              </div>
            </dl>
          </section>
          <section
            className="users-posts"
            aria-labelledby="users-posts-heading"
          >
            <div className="users-section-heading">
              <div>
                <span className="users-eyebrow">ИДЕИ И ИСТОРИИ</span>
                <h2 id="users-posts-heading">Публикации пользователя</h2>
              </div>
              <button
                type="button"
                className="users-refresh"
                onClick={postsRequest.refetch}
                disabled={postsRequest.loading}
              >
                <RefreshCw size={16} /> Повторить запрос публикаций
              </button>
            </div>
            {postsRequest.loading ? (
              <div className="users-state" role="status">
                <h3>Загрузка...</h3>
                <p>Получаем публикации пользователя.</p>
              </div>
            ) : postsError ? (
              <div className="users-state users-state--error" role="alert">
                <h3>Не удалось загрузить публикации</h3>
                <p>{postsError}</p>
              </div>
            ) : postsRequest.data.length === 0 ? (
              <div className="users-state">
                <FileText size={30} />
                <h3>Публикаций пока нет</h3>
                <p>Здесь появятся записи этого пользователя.</p>
              </div>
            ) : (
              <div className="users-posts-grid">
                {postsRequest.data.map((post, index) => (
                  <article className="users-post" key={post.id}>
                    <span className="users-post-number">
                      ЗАПИСЬ {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3>{post.title}</h3>
                    <p>{post.body}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </Container>
  );
}
