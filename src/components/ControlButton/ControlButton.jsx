import classNames from 'classnames'

export default function ControlButton({ className, children, ...props }) {
  return (
    <button type="button" className={classNames('control-button', className)} {...props}>
      {children}
    </button>
  )
}
