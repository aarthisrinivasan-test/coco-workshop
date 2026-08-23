import { TrendingUp, Users, DollarSign, Code2, Bot } from 'lucide-react'

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  TrendingUp,
  Users,
  DollarSign,
  Code2,
  Bot,
}

export function DeptIcon({ name, className }: { name: string; className?: string }) {
  const Icon = iconMap[name] ?? Bot
  return <Icon className={className} />
}
