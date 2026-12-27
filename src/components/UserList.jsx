import UserCard from "./UserCard.jsx";

export default function UserList({ users }) {
  return (
    <div className="users-grid" aria-label="Список пользователей">
      {users.map((user) => (
        <UserCard key={user.id} user={user} />
      ))}
    </div>
  );
}
