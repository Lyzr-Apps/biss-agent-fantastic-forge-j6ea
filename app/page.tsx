'use client'

import React, { useState, useRef, useCallback, useEffect } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  FiCommand,
  FiBarChart2,
  FiClock,
  FiActivity,
  FiBriefcase,
  FiShield,
  FiMail,
  FiUploadCloud,
  FiFile,
  FiSend,
  FiCheck,
  FiX,
  FiAlertTriangle,
  FiChevronDown,
  FiChevronUp,
  FiSearch,
  FiTarget,
  FiZap,
  FiTrendingUp,
  FiEdit3,
  FiLoader,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiDollarSign,
  FiUsers,
  FiMap,
  FiTrash2
} from 'react-icons/fi'

// ---- AGENT IDS ----
const MANAGER_AGENT_ID = '69a13fc7e7aca51c7504829c'
const ANALYST_AGENT_ID = '69a13f89014fb1cbea3a9a24'
const COO_AGENT_ID = '69a13f8a4e0495b1eb150042'
const CRITIC_AGENT_ID = '69a13f9f9269691e8654869f'
const EMAIL_AGENT_ID = '69a13f8b30b61d72bfe62a69'

// ---- TYPESCRIPT INTERFACES ----
interface MissionSummary {
  mission_id?: string
  goal?: string
  status?: string
  timestamp?: string
}

interface RevenuLeakSummary {
  total_value?: string
  churned_client_count?: number
  analysis_period?: string
}

interface ChurnedClient {
  client_name?: string
  email?: string
  last_order_date?: string
  total_historical_spend?: string
  priority?: string
  days_since_last_order?: number
}

interface SpendingPattern {
  pattern_name?: string
  description?: string
  impact?: string
}

interface TopRevenueLeak {
  client_name?: string
  email?: string
  leak_value?: string
  reason?: string
}

interface StrategyOverview {
  title?: string
  summary?: string
  expected_recovery_value?: string
}

interface DiscountTier {
  tier_name?: string
  discount_percentage?: string
  applicable_segment?: string
  conditions?: string
}

interface RoadmapItem {
  quarter?: string
  milestone?: string
  actions?: string
  expected_outcome?: string
}

interface EmailDraft {
  client_name?: string
  client_email?: string
  subject?: string
  body?: string
  offer_terms?: string
  discount_percentage?: string
  margin_safe?: boolean
  risk_level?: string
}

interface OverallRiskScore {
  score?: string
  level?: string
  summary?: string
}

interface DealValidation {
  client_name?: string
  proposed_discount?: string
  margin_impact?: string
  risk_level?: string
  status?: string
  recommendation?: string
}

interface RejectedStrategy {
  strategy_name?: string
  reason?: string
  alternative?: string
}

interface ApprovedStrategy {
  strategy_name?: string
  margin_preserved?: string
  notes?: string
}

interface RiskFlag {
  flag_type?: string
  description?: string
  severity?: string
}

interface Segments {
  high_priority_count?: number
  medium_priority_count?: number
  low_priority_count?: number
}

interface CampaignPlan {
  segment?: string
  approach?: string
  timeline?: string
  channels?: string
}

interface MissionData {
  mission_summary?: MissionSummary
  revenue_leak_summary?: RevenuLeakSummary
  churned_clients?: ChurnedClient[]
  spending_patterns?: SpendingPattern[]
  top_revenue_leaks?: TopRevenueLeak[]
  strategy_overview?: StrategyOverview
  discount_tiers?: DiscountTier[]
  roadmap?: RoadmapItem[]
  email_drafts?: EmailDraft[]
  overall_risk_score?: OverallRiskScore
  deal_validations?: DealValidation[]
  rejected_strategies?: RejectedStrategy[]
  approved_strategies?: ApprovedStrategy[]
  risk_flags?: RiskFlag[]
  segments?: Segments
  campaign_plans?: CampaignPlan[]
}

interface ActivityEntry {
  id: string
  agent: string
  icon: 'analyst' | 'coo' | 'critic' | 'email'
  message: string
  timestamp: string
}

interface MissionHistory {
  id: string
  date: string
  goal: string
  totalValue: string
  emailsSent: number
  status: string
  data: MissionData
}

// ---- SAMPLE DATA ----
const SAMPLE_MISSION_DATA: MissionData = {
  mission_summary: { mission_id: 'MISS-2025-0042', goal: 'Recover lost revenue from churned clients in Q4', status: 'completed', timestamp: '2025-02-27T14:30:00Z' },
  revenue_leak_summary: { total_value: '$847,500', churned_client_count: 12, analysis_period: 'Last 6 months' },
  churned_clients: [
    { client_name: 'Acme Corp', email: 'procurement@acme.com', last_order_date: '2024-08-15', total_historical_spend: '$125,000', priority: 'high', days_since_last_order: 196 },
    { client_name: 'TechFlow Inc', email: 'orders@techflow.io', last_order_date: '2024-09-02', total_historical_spend: '$98,300', priority: 'high', days_since_last_order: 178 },
    { client_name: 'Zenith Labs', email: 'supply@zenithlabs.com', last_order_date: '2024-07-20', total_historical_spend: '$210,750', priority: 'high', days_since_last_order: 222 },
    { client_name: 'Orbit Dynamics', email: 'admin@orbitdyn.com', last_order_date: '2024-10-11', total_historical_spend: '$45,200', priority: 'medium', days_since_last_order: 139 },
    { client_name: 'NovaPeak Solutions', email: 'buying@novapeak.com', last_order_date: '2024-11-05', total_historical_spend: '$67,800', priority: 'medium', days_since_last_order: 114 },
  ],
  spending_patterns: [
    { pattern_name: 'Seasonal Decline', description: 'Orders drop 40% in Q3 across manufacturing clients', impact: 'High - $320K annual impact' },
    { pattern_name: 'Competitor Migration', description: '3 clients shifted to lower-cost suppliers in Asia', impact: 'Critical - $180K lost permanently' },
    { pattern_name: 'Budget Freeze', description: '2 tech clients froze procurement budgets post-layoffs', impact: 'Medium - $95K temporarily paused' },
  ],
  top_revenue_leaks: [
    { client_name: 'Zenith Labs', email: 'supply@zenithlabs.com', leak_value: '$210,750', reason: 'Switched to competitor after pricing dispute' },
    { client_name: 'Acme Corp', email: 'procurement@acme.com', leak_value: '$125,000', reason: 'Procurement team restructured, lost champion' },
    { client_name: 'TechFlow Inc', email: 'orders@techflow.io', leak_value: '$98,300', reason: 'Budget cuts in engineering department' },
    { client_name: 'NovaPeak Solutions', email: 'buying@novapeak.com', leak_value: '$67,800', reason: 'Consolidated vendors to reduce overhead' },
    { client_name: 'Orbit Dynamics', email: 'admin@orbitdyn.com', leak_value: '$45,200', reason: 'Pilot project ended, no renewal discussion' },
  ],
  strategy_overview: { title: 'Multi-Tier Re-engagement Campaign', summary: 'Deploy personalized outreach combining value-add offers, exclusive discounts, and executive-level relationship rebuilding across 3 priority segments.', expected_recovery_value: '$485,000' },
  discount_tiers: [
    { tier_name: 'Platinum Recovery', discount_percentage: '15%', applicable_segment: 'High Priority', conditions: 'Minimum 12-month contract renewal' },
    { tier_name: 'Gold Re-engagement', discount_percentage: '10%', applicable_segment: 'Medium Priority', conditions: '6-month commitment with volume guarantee' },
    { tier_name: 'Silver Incentive', discount_percentage: '5%', applicable_segment: 'Low Priority', conditions: 'First order discount, no commitment required' },
  ],
  roadmap: [
    { quarter: 'Q1 2025', milestone: 'Priority Outreach', actions: 'Contact top 5 churned clients with personalized offers', expected_outcome: 'Re-engage 3 high-priority accounts' },
    { quarter: 'Q2 2025', milestone: 'Campaign Scale', actions: 'Launch email campaigns for medium-priority segment', expected_outcome: 'Recover $150K in recurring revenue' },
    { quarter: 'Q3 2025', milestone: 'Relationship Deepening', actions: 'Executive meetings and quarterly business reviews', expected_outcome: 'Secure 12-month contracts from recovered clients' },
    { quarter: 'Q4 2025', milestone: 'Retention Program', actions: 'Implement early warning system for churn signals', expected_outcome: 'Reduce future churn by 30%' },
  ],
  email_drafts: [
    { client_name: 'Acme Corp', client_email: 'procurement@acme.com', subject: 'Exclusive Partnership Renewal - Special Terms Inside', body: 'Dear Acme Procurement Team,\n\nWe value the strong partnership we have built over the years, and we understand that organizational changes can shift priorities.\n\nWe would love to reconnect and discuss how we can better support your evolving needs. As a token of our commitment, we are offering an exclusive 15% discount on your next order.\n\nLet us schedule a brief call to explore how we can continue delivering value to Acme Corp.\n\nBest regards,\nBissAgent Revenue Team', offer_terms: '15% discount on next order, dedicated account manager', discount_percentage: '15%', margin_safe: true, risk_level: 'low' },
    { client_name: 'Zenith Labs', client_email: 'supply@zenithlabs.com', subject: 'We Want You Back - Enhanced Value Proposition', body: 'Dear Zenith Labs Supply Team,\n\nWe have been reflecting on our partnership and believe there is significant value we can still deliver.\n\nWe have enhanced our product line and competitive pricing structure specifically with labs like yours in mind. We are prepared to offer a 15% discount with a guaranteed price lock for 12 months.\n\nCould we arrange a meeting to discuss your current needs?\n\nWarm regards,\nBissAgent Revenue Team', offer_terms: '15% discount, 12-month price lock guarantee', discount_percentage: '15%', margin_safe: false, risk_level: 'medium' },
    { client_name: 'TechFlow Inc', client_email: 'orders@techflow.io', subject: 'Flexible Solutions for Your Engineering Needs', body: 'Dear TechFlow Engineering Team,\n\nWe understand budget constraints can be challenging. We have developed flexible procurement packages specifically designed for tech companies navigating lean periods.\n\nOur new tiered pricing model could save you up to 10% while maintaining the quality your team depends on.\n\nLet us chat about a solution that works within your current budget.\n\nBest,\nBissAgent Revenue Team', offer_terms: '10% tiered pricing, flexible payment terms', discount_percentage: '10%', margin_safe: true, risk_level: 'low' },
  ],
  overall_risk_score: { score: '6.2/10', level: 'Moderate', summary: 'Overall campaign risk is moderate. Two deals require careful margin monitoring. The Zenith Labs offer approaches minimum margin thresholds.' },
  deal_validations: [
    { client_name: 'Acme Corp', proposed_discount: '15%', margin_impact: '-3.2%', risk_level: 'Low', status: 'Approved', recommendation: 'Proceed with offer. Strong margin buffer.' },
    { client_name: 'Zenith Labs', proposed_discount: '15%', margin_impact: '-7.8%', risk_level: 'Medium', status: 'Conditional', recommendation: 'Reduce discount to 12% or require volume commitment.' },
    { client_name: 'TechFlow Inc', proposed_discount: '10%', margin_impact: '-2.1%', risk_level: 'Low', status: 'Approved', recommendation: 'Safe to proceed. Excellent margin preservation.' },
  ],
  rejected_strategies: [
    { strategy_name: 'Blanket 20% Discount', reason: 'Exceeds margin safety threshold for 4 of 5 clients', alternative: 'Use tiered discount structure based on commitment level' },
    { strategy_name: 'Free Trial Extension', reason: 'Cannibalizes revenue from active paying clients', alternative: 'Offer time-limited pilot at reduced rate' },
  ],
  approved_strategies: [
    { strategy_name: 'Tiered Discount Campaign', margin_preserved: '92%', notes: 'Optimal balance of incentive and profitability' },
    { strategy_name: 'Executive Outreach Program', margin_preserved: '100%', notes: 'Relationship-driven, no margin impact' },
    { strategy_name: 'Volume Commitment Pricing', margin_preserved: '88%', notes: 'Slight margin reduction offset by guaranteed revenue' },
  ],
  risk_flags: [
    { flag_type: 'Margin Risk', description: 'Zenith Labs deal approaches minimum margin threshold at 15% discount', severity: 'High' },
    { flag_type: 'Competitive Risk', description: 'Acme Corp actively evaluating 2 competitor proposals', severity: 'Medium' },
    { flag_type: 'Timing Risk', description: 'Q1 budget cycles closing soon for 3 clients', severity: 'Medium' },
  ],
  segments: { high_priority_count: 3, medium_priority_count: 5, low_priority_count: 4 },
  campaign_plans: [
    { segment: 'High Priority', approach: 'Personalized 1:1 outreach with executive sponsorship', timeline: 'Weeks 1-4', channels: 'Email, Phone, In-person meetings' },
    { segment: 'Medium Priority', approach: 'Semi-automated email campaign with follow-up calls', timeline: 'Weeks 3-8', channels: 'Email, Phone' },
    { segment: 'Low Priority', approach: 'Automated nurture sequence with special offers', timeline: 'Weeks 5-12', channels: 'Email, Marketing automation' },
  ],
}

// ---- ERROR BOUNDARY ----
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---- MARKDOWN RENDERER ----
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ---- GLASS CARD COMPONENT ----
function GlassCard({ children, className, glowColor }: { children: React.ReactNode; className?: string; glowColor?: 'cyan' | 'magenta' | 'yellow' }) {
  const glowClass = glowColor === 'magenta'
    ? 'shadow-[0_0_15px_rgba(255,0,255,0.15)]'
    : glowColor === 'yellow'
    ? 'shadow-[0_0_15px_rgba(255,255,0,0.15)]'
    : 'shadow-[0_0_15px_rgba(0,255,255,0.1)]'
  return (
    <div className={cn('backdrop-blur-[12px] bg-card/40 border border-white/10 rounded-[0.25rem]', glowClass, className)}>
      {children}
    </div>
  )
}

// ---- SEVERITY / RISK BADGE ----
function SeverityBadge({ level }: { level?: string }) {
  const l = (level ?? '').toLowerCase()
  if (l === 'high' || l === 'critical') return <Badge className="bg-destructive/20 text-destructive border-destructive/30 text-xs">{level}</Badge>
  if (l === 'medium' || l === 'moderate') return <Badge className="bg-accent/20 text-accent border-accent/30 text-xs">{level}</Badge>
  if (l === 'low') return <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">{level}</Badge>
  return <Badge className="bg-muted text-muted-foreground text-xs">{level ?? 'N/A'}</Badge>
}

// ---- STATUS BADGE ----
function StatusBadge({ status }: { status?: string }) {
  const s = (status ?? '').toLowerCase()
  if (s === 'approved') return <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs"><FiCheck className="mr-1 h-3 w-3" />{status}</Badge>
  if (s === 'conditional') return <Badge className="bg-accent/20 text-accent border-accent/30 text-xs"><FiAlertTriangle className="mr-1 h-3 w-3" />{status}</Badge>
  if (s === 'rejected') return <Badge className="bg-destructive/20 text-destructive border-destructive/30 text-xs"><FiX className="mr-1 h-3 w-3" />{status}</Badge>
  return <Badge className="bg-muted text-muted-foreground text-xs">{status ?? 'N/A'}</Badge>
}

// ---- AGENT STATUS CARDS ----
interface AgentCardProps {
  name: string
  icon: React.ReactNode
  status: 'idle' | 'processing' | 'complete' | 'error'
  processingText?: string
  color: 'cyan' | 'magenta' | 'yellow' | 'green'
}

function AgentCard({ name, icon, status, processingText, color }: AgentCardProps) {
  const colorMap = {
    cyan: { border: 'border-primary/30', text: 'text-primary', glow: 'shadow-[0_0_15px_rgba(0,255,255,0.2)]', bg: 'bg-primary/10' },
    magenta: { border: 'border-secondary/30', text: 'text-secondary', glow: 'shadow-[0_0_15px_rgba(255,0,255,0.2)]', bg: 'bg-secondary/10' },
    yellow: { border: 'border-accent/30', text: 'text-accent', glow: 'shadow-[0_0_15px_rgba(255,255,0,0.2)]', bg: 'bg-accent/10' },
    green: { border: 'border-green-500/30', text: 'text-green-400', glow: 'shadow-[0_0_15px_rgba(0,255,0,0.2)]', bg: 'bg-green-500/10' },
  }
  const c = colorMap[color]

  return (
    <GlassCard className={cn('p-4 transition-all duration-300', status === 'processing' && c.glow, status === 'processing' && c.border)}>
      <div className="flex items-center gap-3">
        <div className={cn('p-2.5 rounded-[0.25rem]', c.bg)}>
          <span className={c.text}>{icon}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground tracking-[0.02em]">{name}</p>
          <div className="flex items-center gap-2 mt-1">
            {status === 'idle' && (
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                Idle
              </span>
            )}
            {status === 'processing' && (
              <span className={cn('flex items-center gap-1.5 text-xs', c.text)}>
                <FiLoader className="h-3 w-3 animate-spin" />
                {processingText ?? 'Processing...'}
              </span>
            )}
            {status === 'complete' && (
              <span className="flex items-center gap-1.5 text-xs text-green-400">
                <FiCheckCircle className="h-3 w-3" />
                Complete
              </span>
            )}
            {status === 'error' && (
              <span className="flex items-center gap-1.5 text-xs text-destructive">
                <FiXCircle className="h-3 w-3" />
                Error
              </span>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  )
}

// ---- ACTIVITY FEED BUILDER ----
function buildActivityFeed(data: MissionData): ActivityEntry[] {
  const entries: ActivityEntry[] = []
  let idx = 0
  const ts = () => {
    idx++
    return `${idx}s ago`
  }

  const churnedCount = Array.isArray(data?.churned_clients) ? data.churned_clients.length : 0
  if (churnedCount > 0) entries.push({ id: `a-${idx}`, agent: 'Analyst', icon: 'analyst', message: `Identified ${churnedCount} churned clients`, timestamp: ts() })

  const totalValue = data?.revenue_leak_summary?.total_value
  if (totalValue) entries.push({ id: `a-${idx}`, agent: 'Analyst', icon: 'analyst', message: `Calculated ${totalValue} in revenue leaks`, timestamp: ts() })

  const patternsCount = Array.isArray(data?.spending_patterns) ? data.spending_patterns.length : 0
  if (patternsCount > 0) entries.push({ id: `a-${idx}`, agent: 'Analyst', icon: 'analyst', message: `Detected ${patternsCount} spending patterns`, timestamp: ts() })

  const leaksCount = Array.isArray(data?.top_revenue_leaks) ? data.top_revenue_leaks.length : 0
  if (leaksCount > 0) entries.push({ id: `a-${idx}`, agent: 'Analyst', icon: 'analyst', message: `Mapped top ${leaksCount} revenue leaks`, timestamp: ts() })

  const emailCount = Array.isArray(data?.email_drafts) ? data.email_drafts.length : 0
  if (emailCount > 0) entries.push({ id: `a-${idx}`, agent: 'COO Strategist', icon: 'coo', message: `Drafted ${emailCount} re-engagement emails`, timestamp: ts() })

  const roadmapLen = Array.isArray(data?.roadmap) ? data.roadmap.length : 0
  if (roadmapLen > 0) entries.push({ id: `a-${idx}`, agent: 'COO Strategist', icon: 'coo', message: `Built 12-month recovery roadmap with ${roadmapLen} milestones`, timestamp: ts() })

  const tiersLen = Array.isArray(data?.discount_tiers) ? data.discount_tiers.length : 0
  if (tiersLen > 0) entries.push({ id: `a-${idx}`, agent: 'COO Strategist', icon: 'coo', message: `Designed ${tiersLen} discount tiers`, timestamp: ts() })

  const campLen = Array.isArray(data?.campaign_plans) ? data.campaign_plans.length : 0
  if (campLen > 0) entries.push({ id: `a-${idx}`, agent: 'COO Strategist', icon: 'coo', message: `Created ${campLen} campaign plans`, timestamp: ts() })

  const validationsCount = Array.isArray(data?.deal_validations) ? data.deal_validations.length : 0
  if (validationsCount > 0) entries.push({ id: `a-${idx}`, agent: 'Critic', icon: 'critic', message: `Validated ${validationsCount} deals`, timestamp: ts() })

  const rejectedCount = Array.isArray(data?.rejected_strategies) ? data.rejected_strategies.length : 0
  if (rejectedCount > 0) entries.push({ id: `a-${idx}`, agent: 'Critic', icon: 'critic', message: `Rejected ${rejectedCount} unsafe strategies`, timestamp: ts() })

  const flagsCount = Array.isArray(data?.risk_flags) ? data.risk_flags.length : 0
  if (flagsCount > 0) entries.push({ id: `a-${idx}`, agent: 'Critic', icon: 'critic', message: `Flagged ${flagsCount} risk items`, timestamp: ts() })

  const approvedCount = Array.isArray(data?.approved_strategies) ? data.approved_strategies.length : 0
  if (approvedCount > 0) entries.push({ id: `a-${idx}`, agent: 'Critic', icon: 'critic', message: `Approved ${approvedCount} strategies`, timestamp: ts() })

  return entries
}

function getActivityIcon(icon: string) {
  switch (icon) {
    case 'analyst': return <FiBarChart2 className="h-3.5 w-3.5 text-primary" />
    case 'coo': return <FiBriefcase className="h-3.5 w-3.5 text-secondary" />
    case 'critic': return <FiShield className="h-3.5 w-3.5 text-accent" />
    case 'email': return <FiMail className="h-3.5 w-3.5 text-green-400" />
    default: return <FiActivity className="h-3.5 w-3.5 text-muted-foreground" />
  }
}

// ---- SIDEBAR COMPONENT ----
function Sidebar({ activeScreen, onNavigate }: { activeScreen: string; onNavigate: (s: string) => void }) {
  const navItems = [
    { key: 'command', label: 'Command Center', icon: <FiCommand className="h-4 w-4" /> },
    { key: 'results', label: 'Mission Results', icon: <FiBarChart2 className="h-4 w-4" /> },
    { key: 'history', label: 'Mission History', icon: <FiClock className="h-4 w-4" /> },
  ]

  return (
    <div className="fixed left-0 top-0 h-screen w-[220px] bg-card/60 backdrop-blur-[12px] border-r border-white/10 flex flex-col z-40">
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-[0.25rem] bg-primary/20 flex items-center justify-center shadow-[0_0_10px_rgba(0,255,255,0.3)]">
            <FiZap className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-foreground tracking-[0.05em]">BISSAGENT</h1>
            <p className="text-[10px] text-muted-foreground tracking-[0.1em] uppercase">Revenue Recovery</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => onNavigate(item.key)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.25rem] text-sm transition-all duration-200 tracking-[0.02em]',
              activeScreen === item.key
                ? 'bg-primary/15 text-primary shadow-[0_0_10px_rgba(0,255,255,0.15)] border border-primary/30'
                : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
            )}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-green-400 shadow-[0_0_6px_rgba(0,255,0,0.5)]" />
          <span className="tracking-[0.02em]">System Operational</span>
        </div>
        <div className="mt-2 flex flex-col gap-1">
          <span className="text-[10px] text-muted-foreground tracking-[0.02em]">Manager: {MANAGER_AGENT_ID.slice(0, 8)}...</span>
          <span className="text-[10px] text-muted-foreground tracking-[0.02em]">Agents: 4 connected</span>
        </div>
      </div>
    </div>
  )
}

// ---- COMMAND CENTER SCREEN ----
function CommandCenterScreen({
  csvFile,
  setCsvFile,
  csvRowCount,
  setCsvRowCount,
  goal,
  setGoal,
  onLaunchMission,
  isProcessing,
  agentStatuses,
  sampleData,
  error,
}: {
  csvFile: File | null
  setCsvFile: (f: File | null) => void
  csvRowCount: number
  setCsvRowCount: (n: number) => void
  goal: string
  setGoal: (g: string) => void
  onLaunchMission: () => void
  isProcessing: boolean
  agentStatuses: Record<string, 'idle' | 'processing' | 'complete' | 'error'>
  sampleData: boolean
  error: string | null
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFile = useCallback((file: File) => {
    if (!file.name.endsWith('.csv')) return
    setCsvFile(file)
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      if (text) {
        const lines = text.split('\n').filter((l) => l.trim().length > 0)
        setCsvRowCount(Math.max(0, lines.length - 1))
      }
    }
    reader.readAsText(file)
  }, [setCsvFile, setCsvRowCount])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }, [handleFile])

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-2rem)] px-4">
      <div className="w-full max-w-3xl space-y-8">
        {/* Hero */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary tracking-[0.05em] uppercase">
            <FiTarget className="h-3 w-3" />
            Mission Control
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-[0.02em]">
            Revenue Recovery<br />
            <span className="text-primary">Command Center</span>
          </h1>
          <p className="text-sm text-muted-foreground max-w-lg mx-auto tracking-[0.02em]">
            Upload your client data, define your recovery objective, and let the agent swarm analyze, strategize, validate, and execute.
          </p>
        </div>

        {/* CSV Upload */}
        <GlassCard className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <FiUploadCloud className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground tracking-[0.02em]">Data Upload</h3>
          </div>

          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'border-2 border-dashed rounded-[0.25rem] p-8 text-center cursor-pointer transition-all duration-200',
              dragOver ? 'border-primary bg-primary/5 shadow-[0_0_20px_rgba(0,255,255,0.15)]' : 'border-white/20 hover:border-primary/50 hover:bg-white/5',
              csvFile && 'border-green-500/50 bg-green-500/5'
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFile(file)
              }}
            />
            {csvFile ? (
              <div className="flex items-center justify-center gap-3">
                <FiFile className="h-5 w-5 text-green-400" />
                <span className="text-sm text-foreground tracking-[0.02em]">{csvFile.name}</span>
                <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">{csvRowCount} rows</Badge>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setCsvFile(null)
                    setCsvRowCount(0)
                  }}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <FiX className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <FiUploadCloud className="h-8 w-8 text-muted-foreground mx-auto" />
                <p className="text-sm text-muted-foreground tracking-[0.02em]">
                  Drag and drop your CSV file here, or click to browse
                </p>
                <p className="text-xs text-muted-foreground/60">Accepts .csv files with client data</p>
              </div>
            )}
          </div>
        </GlassCard>

        {/* Goal Input */}
        <GlassCard className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <FiTarget className="h-4 w-4 text-secondary" />
            <h3 className="text-sm font-semibold text-foreground tracking-[0.02em]">Business Objective</h3>
          </div>
          <Textarea
            placeholder="e.g., Recover lost revenue from churned clients and design re-engagement campaigns..."
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            rows={3}
            className="bg-muted/30 border-white/10 text-foreground placeholder:text-muted-foreground/50 resize-none tracking-[0.02em]"
          />
        </GlassCard>

        {/* Launch Button */}
        <div className="text-center">
          <Button
            onClick={onLaunchMission}
            disabled={isProcessing || (!csvFile && !sampleData) || (!goal.trim() && !sampleData)}
            className="px-8 py-3 bg-primary text-primary-foreground font-semibold tracking-[0.05em] uppercase text-sm shadow-[0_0_20px_rgba(0,255,255,0.3)] hover:shadow-[0_0_30px_rgba(0,255,255,0.5)] transition-all duration-300 disabled:opacity-40 disabled:shadow-none"
          >
            {isProcessing ? (
              <span className="flex items-center gap-2"><FiLoader className="h-4 w-4 animate-spin" />Mission in Progress...</span>
            ) : (
              <span className="flex items-center gap-2"><FiZap className="h-4 w-4" />Launch Mission</span>
            )}
          </Button>
        </div>

        {/* Error Message */}
        {error && (
          <GlassCard className="p-4 border-destructive/30">
            <div className="flex items-center gap-2 text-destructive text-sm">
              <FiAlertCircle className="h-4 w-4 flex-shrink-0" />
              <span className="tracking-[0.02em]">{error}</span>
            </div>
          </GlassCard>
        )}

        {/* Agent Grid */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <FiActivity className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground tracking-[0.02em]">Agent Swarm Status</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <AgentCard name="Analyst Agent" icon={<FiBarChart2 className="h-5 w-5" />} status={agentStatuses['analyst'] ?? 'idle'} processingText="Crunching data..." color="cyan" />
            <AgentCard name="COO Strategist" icon={<FiBriefcase className="h-5 w-5" />} status={agentStatuses['coo'] ?? 'idle'} processingText="Building strategy..." color="magenta" />
            <AgentCard name="Critic Agent" icon={<FiShield className="h-5 w-5" />} status={agentStatuses['critic'] ?? 'idle'} processingText="Validating deals..." color="yellow" />
            <AgentCard name="Email Delivery" icon={<FiMail className="h-5 w-5" />} status={agentStatuses['email'] ?? 'idle'} processingText="Preparing outbox..." color="green" />
          </div>
        </div>
      </div>
    </div>
  )
}

// ---- EMAIL DRAFT CARD ----
function EmailDraftCard({
  draft,
  index,
  sentEmails,
  sendingEmails,
  emailErrors,
  onSend,
}: {
  draft: EmailDraft
  index: number
  sentEmails: Set<number>
  sendingEmails: Set<number>
  emailErrors: Record<number, string>
  onSend: (index: number, body: string) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editedBody, setEditedBody] = useState(draft?.body ?? '')
  const isSent = sentEmails.has(index)
  const isSending = sendingEmails.has(index)
  const errorMsg = emailErrors[index]

  return (
    <GlassCard className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-foreground tracking-[0.02em]">{draft?.client_name ?? 'Unknown'}</span>
            {draft?.margin_safe === true ? (
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px]"><FiCheck className="mr-0.5 h-2.5 w-2.5" />Margin Safe</Badge>
            ) : draft?.margin_safe === false ? (
              <Badge className="bg-accent/20 text-accent border-accent/30 text-[10px]"><FiAlertTriangle className="mr-0.5 h-2.5 w-2.5" />Margin Risk</Badge>
            ) : null}
            <SeverityBadge level={draft?.risk_level} />
            {isSent && <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px]"><FiCheckCircle className="mr-0.5 h-2.5 w-2.5" />Sent</Badge>}
          </div>
          <p className="text-xs text-muted-foreground mt-1 tracking-[0.02em]">{draft?.client_email ?? ''}</p>
          <p className="text-xs text-primary/80 mt-0.5 tracking-[0.02em]">Subject: {draft?.subject ?? ''}</p>
          {draft?.discount_percentage && (
            <p className="text-xs text-secondary mt-0.5 tracking-[0.02em]">Discount: {draft.discount_percentage}</p>
          )}
        </div>
        <button onClick={() => setExpanded(!expanded)} className="text-muted-foreground hover:text-foreground transition-colors p-1">
          {expanded ? <FiChevronUp className="h-4 w-4" /> : <FiChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-white/10 space-y-3">
          {draft?.offer_terms && (
            <div className="text-xs text-muted-foreground tracking-[0.02em]">
              <span className="text-foreground font-medium">Offer Terms:</span> {draft.offer_terms}
            </div>
          )}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground tracking-[0.02em]">Email Body</span>
              {!isSent && (
                <button onClick={() => setEditing(!editing)} className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors">
                  <FiEdit3 className="h-3 w-3" />{editing ? 'Preview' : 'Edit'}
                </button>
              )}
            </div>
            {editing && !isSent ? (
              <Textarea
                value={editedBody}
                onChange={(e) => setEditedBody(e.target.value)}
                rows={8}
                className="bg-muted/30 border-white/10 text-foreground text-xs resize-none tracking-[0.02em]"
              />
            ) : (
              <div className="bg-muted/20 rounded-[0.25rem] p-3 text-xs text-foreground/80 whitespace-pre-wrap tracking-[0.02em]">
                {editing ? editedBody : (draft?.body ?? '')}
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 text-destructive text-xs">
              <FiXCircle className="h-3 w-3 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {!isSent && (
            <Button
              onClick={() => onSend(index, editedBody || draft?.body || '')}
              disabled={isSending}
              className="w-full bg-primary text-primary-foreground text-xs font-semibold tracking-[0.05em] uppercase shadow-[0_0_15px_rgba(0,255,255,0.2)] hover:shadow-[0_0_20px_rgba(0,255,255,0.4)] transition-all duration-300 disabled:opacity-50"
            >
              {isSending ? (
                <span className="flex items-center gap-2"><FiLoader className="h-3 w-3 animate-spin" />Sending...</span>
              ) : (
                <span className="flex items-center gap-2"><FiSend className="h-3 w-3" />Approve & Send</span>
              )}
            </Button>
          )}
        </div>
      )}
    </GlassCard>
  )
}

// ---- RESULTS SCREEN ----
function ResultsScreen({
  data,
  sentEmails,
  sendingEmails,
  emailErrors,
  onSendEmail,
  activityFeed,
}: {
  data: MissionData
  sentEmails: Set<number>
  sendingEmails: Set<number>
  emailErrors: Record<number, string>
  onSendEmail: (index: number, body: string) => void
  activityFeed: ActivityEntry[]
}) {
  const churnedClients = Array.isArray(data?.churned_clients) ? data.churned_clients : []
  const topLeaks = Array.isArray(data?.top_revenue_leaks) ? data.top_revenue_leaks : []
  const spendingPatterns = Array.isArray(data?.spending_patterns) ? data.spending_patterns : []
  const discountTiers = Array.isArray(data?.discount_tiers) ? data.discount_tiers : []
  const roadmap = Array.isArray(data?.roadmap) ? data.roadmap : []
  const emailDrafts = Array.isArray(data?.email_drafts) ? data.email_drafts : []
  const dealValidations = Array.isArray(data?.deal_validations) ? data.deal_validations : []
  const rejectedStrategies = Array.isArray(data?.rejected_strategies) ? data.rejected_strategies : []
  const approvedStrategies = Array.isArray(data?.approved_strategies) ? data.approved_strategies : []
  const riskFlags = Array.isArray(data?.risk_flags) ? data.risk_flags : []
  const campaignPlans = Array.isArray(data?.campaign_plans) ? data.campaign_plans : []

  return (
    <div className="space-y-6">
      {/* Mission Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">Mission Complete</Badge>
            <span className="text-xs text-muted-foreground tracking-[0.02em]">ID: {data?.mission_summary?.mission_id ?? 'N/A'}</span>
          </div>
          <h2 className="text-xl font-bold text-foreground tracking-[0.02em]">{data?.mission_summary?.goal ?? 'Revenue Recovery Mission'}</h2>
        </div>
        <div className="flex items-center gap-3">
          <GlassCard className="px-4 py-2 text-center" glowColor="cyan">
            <p className="text-[10px] text-muted-foreground uppercase tracking-[0.1em]">Revenue at Risk</p>
            <p className="text-lg font-bold text-primary tracking-[0.02em]">{data?.revenue_leak_summary?.total_value ?? '$0'}</p>
          </GlassCard>
          <GlassCard className="px-4 py-2 text-center" glowColor="magenta">
            <p className="text-[10px] text-muted-foreground uppercase tracking-[0.1em]">Expected Recovery</p>
            <p className="text-lg font-bold text-secondary tracking-[0.02em]">{data?.strategy_overview?.expected_recovery_value ?? '$0'}</p>
          </GlassCard>
        </div>
      </div>

      {/* Three Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* LEFT COLUMN */}
        <div className="space-y-5">
          {/* Revenue Leak Summary */}
          <GlassCard className="p-5" glowColor="cyan">
            <div className="flex items-center gap-2 mb-4">
              <FiDollarSign className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground tracking-[0.02em]">Revenue Leak Summary</h3>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-muted/30 rounded-[0.25rem] p-3 text-center">
                <p className="text-xl font-bold text-primary tracking-[0.02em]">{data?.revenue_leak_summary?.total_value ?? '$0'}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-[0.1em]">Total Leak Value</p>
              </div>
              <div className="bg-muted/30 rounded-[0.25rem] p-3 text-center">
                <p className="text-xl font-bold text-foreground tracking-[0.02em]">{data?.revenue_leak_summary?.churned_client_count ?? 0}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-[0.1em]">Churned Clients</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mb-3 tracking-[0.02em]">Period: {data?.revenue_leak_summary?.analysis_period ?? 'N/A'}</p>

            {/* Segments */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-foreground mb-2 tracking-[0.02em]">Client Segments</p>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs text-destructive"><span className="h-2 w-2 rounded-full bg-destructive" />High Priority</span>
                  <span className="text-xs font-semibold text-foreground">{data?.segments?.high_priority_count ?? 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs text-accent"><span className="h-2 w-2 rounded-full bg-accent" />Medium Priority</span>
                  <span className="text-xs font-semibold text-foreground">{data?.segments?.medium_priority_count ?? 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs text-green-400"><span className="h-2 w-2 rounded-full bg-green-400" />Low Priority</span>
                  <span className="text-xs font-semibold text-foreground">{data?.segments?.low_priority_count ?? 0}</span>
                </div>
              </div>
            </div>

            <Separator className="bg-white/10 my-3" />

            {/* Top Leaks */}
            <div>
              <p className="text-xs font-semibold text-foreground mb-2 tracking-[0.02em]">Top Revenue Leaks</p>
              <div className="space-y-2">
                {topLeaks.map((leak, i) => (
                  <div key={i} className="bg-muted/20 rounded-[0.25rem] p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-foreground tracking-[0.02em]">{leak?.client_name ?? 'Unknown'}</span>
                      <span className="text-xs font-semibold text-destructive tracking-[0.02em]">{leak?.leak_value ?? '$0'}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-0.5 tracking-[0.02em]">{leak?.reason ?? ''}</p>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>

          {/* Spending Patterns */}
          {spendingPatterns.length > 0 && (
            <GlassCard className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <FiTrendingUp className="h-4 w-4 text-accent" />
                <h3 className="text-sm font-semibold text-foreground tracking-[0.02em]">Spending Patterns</h3>
              </div>
              <div className="space-y-2">
                {spendingPatterns.map((p, i) => (
                  <div key={i} className="bg-muted/20 rounded-[0.25rem] p-2.5">
                    <p className="text-xs font-medium text-foreground tracking-[0.02em]">{p?.pattern_name ?? ''}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5 tracking-[0.02em]">{p?.description ?? ''}</p>
                    <p className="text-[10px] text-accent mt-0.5 tracking-[0.02em]">Impact: {p?.impact ?? 'N/A'}</p>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Strategy Roadmap */}
          <GlassCard className="p-5" glowColor="magenta">
            <div className="flex items-center gap-2 mb-3">
              <FiMap className="h-4 w-4 text-secondary" />
              <h3 className="text-sm font-semibold text-foreground tracking-[0.02em]">12-Month Recovery Roadmap</h3>
            </div>
            {data?.strategy_overview?.summary && (
              <p className="text-xs text-muted-foreground mb-3 tracking-[0.02em]">{data.strategy_overview.summary}</p>
            )}
            <div className="space-y-3">
              {roadmap.map((item, i) => (
                <div key={i} className="relative pl-5">
                  <div className="absolute left-0 top-1.5 h-2 w-2 rounded-full bg-secondary shadow-[0_0_6px_rgba(255,0,255,0.5)]" />
                  {i < roadmap.length - 1 && <div className="absolute left-[3px] top-4 h-full w-[2px] bg-secondary/20" />}
                  <p className="text-xs font-semibold text-secondary tracking-[0.02em]">{item?.quarter ?? ''}</p>
                  <p className="text-xs font-medium text-foreground tracking-[0.02em]">{item?.milestone ?? ''}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 tracking-[0.02em]">{item?.actions ?? ''}</p>
                  <p className="text-[10px] text-green-400/80 mt-0.5 tracking-[0.02em]">Expected: {item?.expected_outcome ?? ''}</p>
                </div>
              ))}
            </div>

            {/* Discount Tiers */}
            {discountTiers.length > 0 && (
              <>
                <Separator className="bg-white/10 my-4" />
                <p className="text-xs font-semibold text-foreground mb-2 tracking-[0.02em]">Discount Tiers</p>
                <div className="space-y-2">
                  {discountTiers.map((tier, i) => (
                    <div key={i} className="bg-muted/20 rounded-[0.25rem] p-2.5 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-foreground tracking-[0.02em]">{tier?.tier_name ?? ''}</p>
                        <p className="text-[10px] text-muted-foreground tracking-[0.02em]">{tier?.applicable_segment ?? ''} | {tier?.conditions ?? ''}</p>
                      </div>
                      <Badge className="bg-secondary/20 text-secondary border-secondary/30 text-xs flex-shrink-0">{tier?.discount_percentage ?? ''}</Badge>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Campaign Plans */}
            {campaignPlans.length > 0 && (
              <>
                <Separator className="bg-white/10 my-4" />
                <p className="text-xs font-semibold text-foreground mb-2 tracking-[0.02em]">Campaign Plans</p>
                <div className="space-y-2">
                  {campaignPlans.map((plan, i) => (
                    <div key={i} className="bg-muted/20 rounded-[0.25rem] p-2.5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-foreground tracking-[0.02em]">{plan?.segment ?? ''}</span>
                        <span className="text-[10px] text-muted-foreground tracking-[0.02em]">{plan?.timeline ?? ''}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground tracking-[0.02em]">{plan?.approach ?? ''}</p>
                      <p className="text-[10px] text-primary/70 mt-0.5 tracking-[0.02em]">Channels: {plan?.channels ?? ''}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </GlassCard>
        </div>

        {/* CENTER COLUMN - Email Drafts */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiMail className="h-4 w-4 text-green-400" />
              <h3 className="text-sm font-semibold text-foreground tracking-[0.02em]">Email Drafts</h3>
              <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">{emailDrafts.length}</Badge>
            </div>
            <span className="text-xs text-muted-foreground tracking-[0.02em]">{sentEmails.size} / {emailDrafts.length} sent</span>
          </div>

          <ScrollArea className="h-[calc(100vh-200px)]">
            <div className="space-y-3 pr-3">
              {emailDrafts.map((draft, i) => (
                <EmailDraftCard
                  key={i}
                  draft={draft}
                  index={i}
                  sentEmails={sentEmails}
                  sendingEmails={sendingEmails}
                  emailErrors={emailErrors}
                  onSend={onSendEmail}
                />
              ))}
              {emailDrafts.length === 0 && (
                <GlassCard className="p-8 text-center">
                  <FiMail className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground tracking-[0.02em]">No email drafts generated</p>
                </GlassCard>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-5">
          {/* Activity Feed */}
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <FiActivity className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground tracking-[0.02em]">Agent Activity Feed</h3>
            </div>
            <ScrollArea className="h-[250px]">
              <div className="space-y-2 pr-2">
                {activityFeed.map((entry, i) => (
                  <div key={i} className="flex items-start gap-2.5 py-1.5">
                    <div className="mt-0.5 flex-shrink-0">{getActivityIcon(entry.icon)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground tracking-[0.02em]">
                        <span className="font-semibold">{entry.agent}:</span> {entry.message}
                      </p>
                      <p className="text-[10px] text-muted-foreground/60 tracking-[0.02em]">{entry.timestamp}</p>
                    </div>
                  </div>
                ))}
                {activityFeed.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4 tracking-[0.02em]">No activity yet</p>
                )}
              </div>
            </ScrollArea>
          </GlassCard>

          {/* Risk Assessment */}
          <GlassCard className="p-5" glowColor="yellow">
            <div className="flex items-center gap-2 mb-3">
              <FiShield className="h-4 w-4 text-accent" />
              <h3 className="text-sm font-semibold text-foreground tracking-[0.02em]">Risk Assessment</h3>
            </div>

            {/* Overall Score */}
            <div className="bg-muted/30 rounded-[0.25rem] p-3 mb-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground tracking-[0.02em]">Overall Risk Score</span>
                <SeverityBadge level={data?.overall_risk_score?.level} />
              </div>
              <p className="text-lg font-bold text-accent tracking-[0.02em]">{data?.overall_risk_score?.score ?? 'N/A'}</p>
              <p className="text-[10px] text-muted-foreground mt-1 tracking-[0.02em]">{data?.overall_risk_score?.summary ?? ''}</p>
            </div>

            {/* Risk Flags */}
            {riskFlags.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-foreground mb-2 tracking-[0.02em]">Risk Flags</p>
                <div className="space-y-1.5">
                  {riskFlags.map((flag, i) => (
                    <div key={i} className="flex items-start gap-2 bg-muted/20 rounded-[0.25rem] p-2">
                      <FiAlertTriangle className={cn('h-3 w-3 mt-0.5 flex-shrink-0', (flag?.severity ?? '').toLowerCase() === 'high' ? 'text-destructive' : 'text-accent')} />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-medium text-foreground tracking-[0.02em]">{flag?.flag_type ?? ''}</span>
                          <SeverityBadge level={flag?.severity} />
                        </div>
                        <p className="text-[10px] text-muted-foreground tracking-[0.02em]">{flag?.description ?? ''}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Separator className="bg-white/10 my-3" />

            {/* Deal Validations */}
            <Tabs defaultValue="validations" className="w-full">
              <TabsList className="bg-muted/30 w-full grid grid-cols-3 h-8">
                <TabsTrigger value="validations" className="text-[10px] data-[state=active]:bg-primary/20 data-[state=active]:text-primary tracking-[0.02em]">Deals</TabsTrigger>
                <TabsTrigger value="approved" className="text-[10px] data-[state=active]:bg-green-500/20 data-[state=active]:text-green-400 tracking-[0.02em]">Approved</TabsTrigger>
                <TabsTrigger value="rejected" className="text-[10px] data-[state=active]:bg-destructive/20 data-[state=active]:text-destructive tracking-[0.02em]">Rejected</TabsTrigger>
              </TabsList>

              <TabsContent value="validations" className="mt-2">
                <ScrollArea className="h-[250px]">
                  <div className="space-y-2 pr-2">
                    {dealValidations.map((v, i) => (
                      <div key={i} className="bg-muted/20 rounded-[0.25rem] p-2.5">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-foreground tracking-[0.02em]">{v?.client_name ?? ''}</span>
                          <StatusBadge status={v?.status} />
                        </div>
                        <div className="grid grid-cols-2 gap-1 text-[10px] text-muted-foreground tracking-[0.02em]">
                          <span>Discount: {v?.proposed_discount ?? ''}</span>
                          <span>Margin: {v?.margin_impact ?? ''}</span>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          <SeverityBadge level={v?.risk_level} />
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1 tracking-[0.02em]">{v?.recommendation ?? ''}</p>
                      </div>
                    ))}
                    {dealValidations.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No validations</p>}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="approved" className="mt-2">
                <ScrollArea className="h-[250px]">
                  <div className="space-y-2 pr-2">
                    {approvedStrategies.map((s, i) => (
                      <div key={i} className="bg-green-500/5 border border-green-500/20 rounded-[0.25rem] p-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-foreground tracking-[0.02em]">{s?.strategy_name ?? ''}</span>
                          <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px]">{s?.margin_preserved ?? ''} margin</Badge>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1 tracking-[0.02em]">{s?.notes ?? ''}</p>
                      </div>
                    ))}
                    {approvedStrategies.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No approved strategies</p>}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="rejected" className="mt-2">
                <ScrollArea className="h-[250px]">
                  <div className="space-y-2 pr-2">
                    {rejectedStrategies.map((s, i) => (
                      <div key={i} className="bg-destructive/5 border border-destructive/20 rounded-[0.25rem] p-2.5">
                        <p className="text-xs font-medium text-foreground tracking-[0.02em]">{s?.strategy_name ?? ''}</p>
                        <p className="text-[10px] text-destructive/80 mt-0.5 tracking-[0.02em]">Reason: {s?.reason ?? ''}</p>
                        <p className="text-[10px] text-green-400/70 mt-0.5 tracking-[0.02em]">Alternative: {s?.alternative ?? ''}</p>
                      </div>
                    ))}
                    {rejectedStrategies.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No rejected strategies</p>}
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </GlassCard>

          {/* Churned Clients */}
          {churnedClients.length > 0 && (
            <GlassCard className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <FiUsers className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground tracking-[0.02em]">Churned Clients</h3>
                <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">{churnedClients.length}</Badge>
              </div>
              <ScrollArea className="h-[200px]">
                <div className="space-y-2 pr-2">
                  {churnedClients.map((client, i) => (
                    <div key={i} className="bg-muted/20 rounded-[0.25rem] p-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-foreground tracking-[0.02em]">{client?.client_name ?? 'Unknown'}</span>
                        <SeverityBadge level={client?.priority} />
                      </div>
                      <p className="text-[10px] text-muted-foreground tracking-[0.02em]">{client?.email ?? ''}</p>
                      <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground tracking-[0.02em]">
                        <span>Spend: {client?.total_historical_spend ?? '$0'}</span>
                        <span>Last: {client?.last_order_date ?? 'N/A'}</span>
                        <span>{client?.days_since_last_order ?? 0}d ago</span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  )
}

// ---- HISTORY SCREEN ----
function HistoryScreen({
  history,
  onClearHistory,
  onSelectMission,
}: {
  history: MissionHistory[]
  onClearHistory: () => void
  onSelectMission: (mission: MissionHistory) => void
}) {
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filtered = history.filter((m) => {
    if (!search.trim()) return true
    const s = search.toLowerCase()
    return (m.goal ?? '').toLowerCase().includes(s) || (m.date ?? '').toLowerCase().includes(s) || (m.totalValue ?? '').toLowerCase().includes(s)
  })

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground tracking-[0.02em]">Mission History</h2>
          <p className="text-xs text-muted-foreground tracking-[0.02em]">{history.length} mission{history.length !== 1 ? 's' : ''} logged</p>
        </div>
        {history.length > 0 && (
          <Button variant="outline" size="sm" onClick={onClearHistory} className="text-xs border-white/10 text-muted-foreground hover:text-destructive hover:border-destructive/30">
            <FiTrash2 className="h-3 w-3 mr-1" />Clear History
          </Button>
        )}
      </div>

      {history.length > 0 && (
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search missions by goal or date..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-muted/30 border-white/10 text-foreground placeholder:text-muted-foreground/50 tracking-[0.02em]"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <FiClock className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground tracking-[0.02em]">
            {history.length === 0 ? 'No missions yet. Launch your first mission from the Command Center.' : 'No missions match your search.'}
          </p>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {filtered.map((mission) => (
            <GlassCard key={mission.id} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px]">{mission.status ?? 'Complete'}</Badge>
                    <span className="text-[10px] text-muted-foreground tracking-[0.02em]">{mission.date}</span>
                  </div>
                  <p className="text-sm font-medium text-foreground tracking-[0.02em] line-clamp-2">{mission.goal}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground tracking-[0.02em]">
                    <span className="flex items-center gap-1"><FiDollarSign className="h-3 w-3 text-primary" />{mission.totalValue}</span>
                    <span className="flex items-center gap-1"><FiMail className="h-3 w-3 text-green-400" />{mission.emailsSent} emails sent</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => onSelectMission(mission)} className="text-xs border-primary/30 text-primary hover:bg-primary/10">
                    View Results
                  </Button>
                  <button onClick={() => setExpandedId(expandedId === mission.id ? null : mission.id)} className="text-muted-foreground hover:text-foreground transition-colors p-1">
                    {expandedId === mission.id ? <FiChevronUp className="h-4 w-4" /> : <FiChevronDown className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {expandedId === mission.id && (
                <div className="mt-3 pt-3 border-t border-white/10">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs tracking-[0.02em]">
                    <div className="bg-muted/20 rounded-[0.25rem] p-2 text-center">
                      <p className="text-muted-foreground">Churned Clients</p>
                      <p className="text-foreground font-semibold">{mission.data?.revenue_leak_summary?.churned_client_count ?? 0}</p>
                    </div>
                    <div className="bg-muted/20 rounded-[0.25rem] p-2 text-center">
                      <p className="text-muted-foreground">Emails Drafted</p>
                      <p className="text-foreground font-semibold">{Array.isArray(mission.data?.email_drafts) ? mission.data.email_drafts.length : 0}</p>
                    </div>
                    <div className="bg-muted/20 rounded-[0.25rem] p-2 text-center">
                      <p className="text-muted-foreground">Deals Validated</p>
                      <p className="text-foreground font-semibold">{Array.isArray(mission.data?.deal_validations) ? mission.data.deal_validations.length : 0}</p>
                    </div>
                    <div className="bg-muted/20 rounded-[0.25rem] p-2 text-center">
                      <p className="text-muted-foreground">Risk Score</p>
                      <p className="text-foreground font-semibold">{mission.data?.overall_risk_score?.score ?? 'N/A'}</p>
                    </div>
                  </div>
                  {mission.data?.strategy_overview?.summary && (
                    <div className="mt-3 bg-muted/20 rounded-[0.25rem] p-3">
                      <p className="text-[10px] text-muted-foreground mb-1 tracking-[0.02em]">Strategy Summary</p>
                      <p className="text-xs text-foreground tracking-[0.02em]">{mission.data.strategy_overview.summary}</p>
                    </div>
                  )}
                </div>
              )}
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  )
}

// ---- LOADING SKELETON ----
function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-64 bg-muted/40" />
        <div className="flex gap-3">
          <Skeleton className="h-16 w-36 bg-muted/40 rounded-[0.25rem]" />
          <Skeleton className="h-16 w-36 bg-muted/40 rounded-[0.25rem]" />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="space-y-5">
          <Skeleton className="h-80 w-full bg-muted/40 rounded-[0.25rem]" />
          <Skeleton className="h-60 w-full bg-muted/40 rounded-[0.25rem]" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-32 w-full bg-muted/40 rounded-[0.25rem]" />
          <Skeleton className="h-32 w-full bg-muted/40 rounded-[0.25rem]" />
          <Skeleton className="h-32 w-full bg-muted/40 rounded-[0.25rem]" />
        </div>
        <div className="space-y-5">
          <Skeleton className="h-64 w-full bg-muted/40 rounded-[0.25rem]" />
          <Skeleton className="h-72 w-full bg-muted/40 rounded-[0.25rem]" />
        </div>
      </div>
    </div>
  )
}

// ===========================================================================
// MAIN PAGE COMPONENT
// ===========================================================================
export default function Page() {
  // ---- Screen navigation ----
  const [activeScreen, setActiveScreen] = useState<'command' | 'results' | 'history'>('command')

  // ---- Sample data toggle ----
  const [sampleData, setSampleData] = useState(false)

  // ---- Command center state ----
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [csvRowCount, setCsvRowCount] = useState(0)
  const [goal, setGoal] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [agentStatuses, setAgentStatuses] = useState<Record<string, 'idle' | 'processing' | 'complete' | 'error'>>({
    analyst: 'idle',
    coo: 'idle',
    critic: 'idle',
    email: 'idle',
  })
  const [missionError, setMissionError] = useState<string | null>(null)

  // ---- Results state ----
  const [missionData, setMissionData] = useState<MissionData | null>(null)
  const [activityFeed, setActivityFeed] = useState<ActivityEntry[]>([])
  const [sentEmails, setSentEmails] = useState<Set<number>>(new Set())
  const [sendingEmails, setSendingEmails] = useState<Set<number>>(new Set())
  const [emailErrors, setEmailErrors] = useState<Record<number, string>>({})
  const [isLoadingResults, setIsLoadingResults] = useState(false)

  // ---- History state ----
  const [history, setHistory] = useState<MissionHistory[]>([])

  // ---- Load history from localStorage ----
  useEffect(() => {
    try {
      const saved = localStorage.getItem('bissagent_mission_history')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setHistory(parsed)
      }
    } catch {
      // Ignore parse errors
    }
  }, [])

  // ---- Save history to localStorage ----
  const saveHistory = useCallback((newHistory: MissionHistory[]) => {
    setHistory(newHistory)
    try {
      localStorage.setItem('bissagent_mission_history', JSON.stringify(newHistory))
    } catch {
      // Ignore storage errors
    }
  }, [])

  // ---- Handle sample data toggle ----
  useEffect(() => {
    if (sampleData) {
      setGoal('Recover lost revenue from churned clients in Q4')
      setCsvRowCount(156)
    } else if (!missionData) {
      // Only clear if no real mission data
    }
  }, [sampleData, missionData])

  // ---- Launch Mission ----
  const handleLaunchMission = useCallback(async () => {
    setMissionError(null)
    setIsProcessing(true)
    setSentEmails(new Set())
    setSendingEmails(new Set())
    setEmailErrors({})

    // If sample data, skip API call and use sample
    if (sampleData) {
      setAgentStatuses({ analyst: 'processing', coo: 'idle', critic: 'idle', email: 'idle' })
      await new Promise((r) => setTimeout(r, 800))
      setAgentStatuses({ analyst: 'processing', coo: 'processing', critic: 'idle', email: 'idle' })
      await new Promise((r) => setTimeout(r, 800))
      setAgentStatuses({ analyst: 'complete', coo: 'processing', critic: 'processing', email: 'idle' })
      await new Promise((r) => setTimeout(r, 800))
      setAgentStatuses({ analyst: 'complete', coo: 'complete', critic: 'complete', email: 'idle' })

      setMissionData(SAMPLE_MISSION_DATA)
      setActivityFeed(buildActivityFeed(SAMPLE_MISSION_DATA))

      // Save to history
      const newEntry: MissionHistory = {
        id: `sample-${Date.now()}`,
        date: new Date().toLocaleDateString(),
        goal: 'Recover lost revenue from churned clients in Q4',
        totalValue: SAMPLE_MISSION_DATA.revenue_leak_summary?.total_value ?? '$0',
        emailsSent: 0,
        status: 'Complete',
        data: SAMPLE_MISSION_DATA,
      }
      saveHistory([newEntry, ...history])

      setIsProcessing(false)
      setActiveScreen('results')
      return
    }

    try {
      // Step 1: Upload CSV
      let assetIds: string[] = []
      if (csvFile) {
        setAgentStatuses({ analyst: 'processing', coo: 'idle', critic: 'idle', email: 'idle' })
        const uploadResult = await uploadFiles(csvFile)
        if (!uploadResult.success) {
          setMissionError('Failed to upload CSV file: ' + (uploadResult.error ?? 'Unknown error'))
          setIsProcessing(false)
          setAgentStatuses({ analyst: 'error', coo: 'idle', critic: 'idle', email: 'idle' })
          return
        }
        assetIds = Array.isArray(uploadResult.asset_ids) ? uploadResult.asset_ids : []
      }

      // Step 2: Call Mission Control Manager
      setAgentStatuses({ analyst: 'processing', coo: 'processing', critic: 'idle', email: 'idle' })

      const message = `Business Goal: ${goal}\n\nCSV Data uploaded as assets. Please analyze the client data, build recovery strategies, validate deals, and draft re-engagement emails.`

      const result = await callAIAgent(
        message,
        MANAGER_AGENT_ID,
        assetIds.length > 0 ? { assets: assetIds } : undefined
      )

      if (!result?.success) {
        setMissionError(result?.error ?? 'Mission failed. Please try again.')
        setIsProcessing(false)
        setAgentStatuses({ analyst: 'error', coo: 'error', critic: 'error', email: 'idle' })
        return
      }

      setAgentStatuses({ analyst: 'complete', coo: 'complete', critic: 'processing', email: 'idle' })
      await new Promise((r) => setTimeout(r, 500))
      setAgentStatuses({ analyst: 'complete', coo: 'complete', critic: 'complete', email: 'idle' })

      const responseData = result?.response?.result as MissionData
      setMissionData(responseData)
      setActivityFeed(buildActivityFeed(responseData))

      // Save to history
      const newEntry: MissionHistory = {
        id: `mission-${Date.now()}`,
        date: new Date().toLocaleDateString(),
        goal: goal,
        totalValue: responseData?.revenue_leak_summary?.total_value ?? '$0',
        emailsSent: 0,
        status: 'Complete',
        data: responseData,
      }
      saveHistory([newEntry, ...history])

      setIsProcessing(false)
      setActiveScreen('results')
    } catch (err) {
      setMissionError(err instanceof Error ? err.message : 'An unexpected error occurred')
      setIsProcessing(false)
      setAgentStatuses({ analyst: 'error', coo: 'error', critic: 'error', email: 'idle' })
    }
  }, [csvFile, goal, sampleData, history, saveHistory])

  // ---- Send Email ----
  const handleSendEmail = useCallback(async (index: number, body: string) => {
    const emailDrafts = Array.isArray(missionData?.email_drafts) ? missionData.email_drafts : []
    const draft = emailDrafts[index]
    if (!draft) return

    setSendingEmails((prev) => new Set(prev).add(index))
    setEmailErrors((prev) => {
      const next = { ...prev }
      delete next[index]
      return next
    })

    try {
      setAgentStatuses((prev) => ({ ...prev, email: 'processing' }))
      const result = await callAIAgent(
        `Send this email:\nTo: ${draft.client_email ?? ''}\nSubject: ${draft.subject ?? ''}\nBody: ${body}`,
        EMAIL_AGENT_ID
      )

      if (result?.success) {
        setSentEmails((prev) => new Set(prev).add(index))
        setActivityFeed((prev) => [
          { id: `email-${Date.now()}`, agent: 'Email Delivery', icon: 'email' as const, message: `Email sent to ${draft.client_name ?? 'client'}`, timestamp: 'Just now' },
          ...prev,
        ])

        // Update history email count
        setHistory((prev) => {
          if (prev.length > 0) {
            const updated = [...prev]
            updated[0] = { ...updated[0], emailsSent: (updated[0].emailsSent ?? 0) + 1 }
            try { localStorage.setItem('bissagent_mission_history', JSON.stringify(updated)) } catch {}
            return updated
          }
          return prev
        })
      } else {
        setEmailErrors((prev) => ({ ...prev, [index]: result?.error ?? 'Failed to send email' }))
      }

      setAgentStatuses((prev) => ({ ...prev, email: 'idle' }))
    } catch (err) {
      setEmailErrors((prev) => ({ ...prev, [index]: err instanceof Error ? err.message : 'Send failed' }))
      setAgentStatuses((prev) => ({ ...prev, email: 'error' }))
    } finally {
      setSendingEmails((prev) => {
        const next = new Set(prev)
        next.delete(index)
        return next
      })
    }
  }, [missionData])

  // ---- Clear History ----
  const handleClearHistory = useCallback(() => {
    saveHistory([])
  }, [saveHistory])

  // ---- Select Mission from History ----
  const handleSelectMission = useCallback((mission: MissionHistory) => {
    setMissionData(mission.data)
    setActivityFeed(buildActivityFeed(mission.data))
    setSentEmails(new Set())
    setSendingEmails(new Set())
    setEmailErrors({})
    setAgentStatuses({ analyst: 'complete', coo: 'complete', critic: 'complete', email: 'idle' })
    setActiveScreen('results')
  }, [])

  // Determine data to display on results
  const displayData = missionData ?? (sampleData ? SAMPLE_MISSION_DATA : null)

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans">
        {/* Sidebar */}
        <Sidebar activeScreen={activeScreen} onNavigate={(s) => setActiveScreen(s as 'command' | 'results' | 'history')} />

        {/* Main Content */}
        <div className="ml-[220px] min-h-screen">
          {/* Top Bar */}
          <div className="sticky top-0 z-30 backdrop-blur-[12px] bg-background/60 border-b border-white/10 px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground tracking-[0.02em]">
                {activeScreen === 'command' && 'Command Center'}
                {activeScreen === 'results' && 'Mission Results'}
                {activeScreen === 'history' && 'Mission History'}
              </span>
              {isProcessing && (
                <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px] animate-pulse">
                  <FiLoader className="mr-1 h-2.5 w-2.5 animate-spin" />Processing
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground tracking-[0.02em]">Sample Data</Label>
              <Switch
                id="sample-toggle"
                checked={sampleData}
                onCheckedChange={setSampleData}
              />
            </div>
          </div>

          {/* Screen Content */}
          <div className="p-6">
            {activeScreen === 'command' && (
              <CommandCenterScreen
                csvFile={csvFile}
                setCsvFile={setCsvFile}
                csvRowCount={csvRowCount}
                setCsvRowCount={setCsvRowCount}
                goal={goal}
                setGoal={setGoal}
                onLaunchMission={handleLaunchMission}
                isProcessing={isProcessing}
                agentStatuses={agentStatuses}
                sampleData={sampleData}
                error={missionError}
              />
            )}

            {activeScreen === 'results' && (
              displayData ? (
                isLoadingResults ? (
                  <LoadingSkeleton />
                ) : (
                  <ResultsScreen
                    data={displayData}
                    sentEmails={sentEmails}
                    sendingEmails={sendingEmails}
                    emailErrors={emailErrors}
                    onSendEmail={handleSendEmail}
                    activityFeed={activityFeed}
                  />
                )
              ) : (
                <div className="flex flex-col items-center justify-center min-h-[60vh]">
                  <GlassCard className="p-12 text-center max-w-md">
                    <FiBarChart2 className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <h3 className="text-sm font-semibold text-foreground mb-2 tracking-[0.02em]">No Mission Data</h3>
                    <p className="text-xs text-muted-foreground mb-4 tracking-[0.02em]">Launch a mission from the Command Center or enable Sample Data to preview results.</p>
                    <Button
                      onClick={() => setActiveScreen('command')}
                      className="bg-primary text-primary-foreground text-xs font-semibold tracking-[0.05em] uppercase shadow-[0_0_15px_rgba(0,255,255,0.2)]"
                    >
                      <FiCommand className="mr-1.5 h-3 w-3" />Go to Command Center
                    </Button>
                  </GlassCard>
                </div>
              )
            )}

            {activeScreen === 'history' && (
              <HistoryScreen
                history={history}
                onClearHistory={handleClearHistory}
                onSelectMission={handleSelectMission}
              />
            )}
          </div>

          {/* Agent Status Footer */}
          <div className="fixed bottom-0 right-0 left-[220px] z-30 backdrop-blur-[12px] bg-background/60 border-t border-white/10 px-6 py-2">
            <div className="flex items-center justify-between text-[10px] text-muted-foreground tracking-[0.02em]">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className={cn('h-1.5 w-1.5 rounded-full', agentStatuses['analyst'] === 'processing' ? 'bg-primary animate-pulse' : agentStatuses['analyst'] === 'complete' ? 'bg-green-400' : 'bg-muted-foreground')} />
                  Analyst
                </span>
                <span className="flex items-center gap-1.5">
                  <span className={cn('h-1.5 w-1.5 rounded-full', agentStatuses['coo'] === 'processing' ? 'bg-secondary animate-pulse' : agentStatuses['coo'] === 'complete' ? 'bg-green-400' : 'bg-muted-foreground')} />
                  COO
                </span>
                <span className="flex items-center gap-1.5">
                  <span className={cn('h-1.5 w-1.5 rounded-full', agentStatuses['critic'] === 'processing' ? 'bg-accent animate-pulse' : agentStatuses['critic'] === 'complete' ? 'bg-green-400' : 'bg-muted-foreground')} />
                  Critic
                </span>
                <span className="flex items-center gap-1.5">
                  <span className={cn('h-1.5 w-1.5 rounded-full', agentStatuses['email'] === 'processing' ? 'bg-green-400 animate-pulse' : agentStatuses['email'] === 'complete' ? 'bg-green-400' : 'bg-muted-foreground')} />
                  Email
                </span>
              </div>
              <span>Manager: {MANAGER_AGENT_ID} | Email: {EMAIL_AGENT_ID}</span>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
