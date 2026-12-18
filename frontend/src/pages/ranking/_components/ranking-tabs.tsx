import { NavLink } from 'react-router-dom'

const RANKING_TABS = [
  { to: '/user-ranking', label: 'ユーザーランキング' },
  { to: '/book-ranking', label: '本ランキング' },
]

// ユーザーランキングと本ランキングを切り替えるタブ。lg以上では縦並びにしてサイドバーの列幅に揃える
export const RankingTabs = () => (
  <div
    role="tablist"
    className="tabs tabs-box tabs-sm shrink-0 self-center lg:w-full lg:flex-col lg:items-stretch lg:self-start"
  >
    {RANKING_TABS.map(({ to, label }) => (
      <NavLink
        key={to}
        to={to}
        role="tab"
        className={({ isActive }) => `tab ${isActive ? 'tab-active' : ''}`}
      >
        {label}
      </NavLink>
    ))}
  </div>
)
