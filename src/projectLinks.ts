import { portfolio as data, type Project } from './portfolio'

export type ProjectTarget = { project: Project; workflowIndex: number }

export function projectHref(project: Project, workflowIndex = 0) {
  const workflow = project.workflows?.[workflowIndex - 1]
  return `#project/${project.id}${workflow ? '/' + workflow.id : ''}`
}

export function projectTarget(hash: string): ProjectTarget | null {
  const [prefix, projectId, workflowId, ...extra] = hash.split('/')
  if (prefix !== '#project' || extra.length) return null
  const formerWorkflows: Record<string, string> = {
    'enterprise-docsearch': 'document-search',
    'enterprise-text-to-sql': 'text-to-sql',
    'agentic-ai-langgraph': 'agentic-ai',
  }
  const formerWorkflow = Object.hasOwn(formerWorkflows, projectId) ? formerWorkflows[projectId] : undefined
  const path = workflowId ?? formerWorkflow
  const project = data.projects.find(({ id }) =>
    id === (formerWorkflow || projectId === 'enterprise-ai-search' ? 'finassist' : projectId),
  )
  if (!project) return null
  const workflowIndex = path === undefined
    ? 0
    : (project.workflows?.findIndex(({ id }) => id === path) ?? -1) + 1
  return path !== undefined && workflowIndex === 0 ? null : { project, workflowIndex }
}
