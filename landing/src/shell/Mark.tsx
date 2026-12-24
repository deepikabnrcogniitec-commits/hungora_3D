/** The Hungora "H" with its spoon, drawn as shapes so the opening can animate each part. */
export default function Mark({ label }: { label?: string }) {
  return (
    <svg className="mark" viewBox="358 274 544 584" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <rect className="mark__bar" x="364" y="289" width="150" height="563" rx="30" fill="#ffad0d" />
      <path className="mark__leg" d="M500 547H865a30 30 0 0 1 30 30V822a30 30 0 0 1-30 30H779a30 30 0 0 1-30-30V663a6 6 0 0 0-6-6H500Z" fill="#ffad0d" />
      <path className="mark__spoon" d="M777 547a6 6 0 0 0 6-6V474a6 6 0 0 1 6-6H806a6 6 0 0 1 6 6V541a6 6 0 0 0 6 6Z" fill="#ffad0d" />
      <path
        className="mark__ring"
        fillRule="evenodd"
        d="M787 471A97 97 0 1 1 809 471V436q0-4 4-7a43 53 0 1 0-30 0q4 3 4 7Z"
        fill="#f12325"
      />
    </svg>
  )
}
