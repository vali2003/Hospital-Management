export default function StatsCard({ title, value, color }) {
  return (
    <div className={`p-3 rounded shadow-sm ${color} text-white`}>
      <h6>{title}</h6>
      <h3>{value}</h3>
    </div>
  );
}
