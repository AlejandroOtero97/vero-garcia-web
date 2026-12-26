import { Component, type ReactNode } from 'react'

/** Si una parte no se pudo bajar o falla, el resto de la página sigue andando. */
export class Resguardo extends Component<{ children: ReactNode; aviso?: ReactNode }, { fallo: boolean }> {
  state = { fallo: false }
  static getDerivedStateFromError = () => ({ fallo: true })
  render() {
    return this.state.fallo ? this.props.aviso : this.props.children
  }
}
