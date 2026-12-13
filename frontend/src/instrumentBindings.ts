import type {Course, Device} from './types'

export function instrumentBinding(course: Course, device: string) {
  const component = course.bindings.instruments.find(binding => binding.devices.includes(device))!
  return {component, devices: component.devices.map(id => course.devices.find(item => item.id === id)!)}
}

export function instrumentDevices(course: Course): Device[] {
  return course.bindings.instruments.flatMap(binding =>
    binding.devices.map(id => course.devices.find(device => device.id === id)!))
}

export function counterWindowName(course: Course, device: string) {
  const binding = instrumentBinding(course, device)
  if (binding.devices.length < 2) return null
  const index = binding.devices.findIndex(item => item.id === device)
  return `窗 ${index < 26 ? String.fromCharCode(65 + index) : index + 1}`
}

export function deviceName(course: Course, device: string) {
  const {component} = instrumentBinding(course, device)
  const definition = course.devices.find(item => item.id === device)!
  const label = component.label
  const duplicate = course.bindings.instruments.some(part => part.id !== component.id && part.label === label)
  const instrument = duplicate ? `${label}（${component.id}）` : label
  const window = definition.kind === 'counter' ? counterWindowName(course, device) : null
  return window ? `${instrument} · ${window}` : instrument
}
