import { portfolio as data, type Project } from './portfolio'

export type ProjectTarget = { project: Project; workflowIndex: number }

export function projectHref(project: Project, workflowIndex = 0) {
  const workflow = project.workflows?.[workflowIndex - 1]
  return `#project/${project.id}${workflow ? '/' + workflow.id : ''}`
}

export function projectTarget(hash: string): ProjectTarget | null {
  const [prefix, projectId, workflowId, ...extra] = hash.split('/')
  if (prefix !== '#project' || extra.length) return null
  const project = data.projects.find(({ id }) => id === (projectId === 'enterprise-ai-search' ? 'finassist' : projectId))
  if (!project) return null
  const workflowIndex = workflowId === undefined
    ? 0
    : (project.workflows?.findIndex(({ id }) => id === workflowId) ?? -1) + 1
  return workflowId !== undefined && workflowIndex === 0 ? null : { project, workflowIndex }
}
