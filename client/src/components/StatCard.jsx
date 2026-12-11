
function StatCard({ title, value, change, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <p>{title}</p>
        <Icon size={21} />
      </div>

      <h2>{value}</h2>
      <span>{change}</span>
    </div>
  );
}

export default StatCard;
