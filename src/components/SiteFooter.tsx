const LINK = 'text-primary underline underline-offset-2 hover:text-primary-active'

export default function SiteFooter() {
  return (
    <footer className="mx-auto max-w-[1120px] px-4 pb-8 pt-6 text-center text-[13px] leading-relaxed text-mute sm:px-6">
      <p>
        <span className="whitespace-nowrap">© Patrick Galicia</span>
        <span aria-hidden="true"> · </span>
        <a className={LINK} href="https://buymeacoffee.com/patrickgalicia" target="_blank" rel="noreferrer">
          Buy Me A Coffee
        </a>
        <span aria-hidden="true"> · </span>
        <span className="inline-block">
          Data and images from{' '}
          <a className={LINK} href="https://api.nookipedia.com/" target="_blank" rel="noreferrer">
            Nookipedia
          </a>
        </span>
      </p>
      <p className="mt-1">A fan-made puzzle. Animal Crossing is a trademark of Nintendo; this site is not affiliated with it.</p>
    </footer>
  )
}
