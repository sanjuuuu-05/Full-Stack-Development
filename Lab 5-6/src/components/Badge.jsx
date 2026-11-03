// Small coloured pill used for severity and status
function Badge({ text, kind }) {
  return <span className={'badge badge-' + kind}>{text}</span>
}

export default Badge
