import { Block, BlockFooter, Button, Navbar, Page } from 'framework7-react'

export default function TrainingPage() {
  return (
    <Page>
      <Navbar title="Tréning" large transparent />
      <Block>
        <Button large fill round disabled>
          Začať tréning
        </Button>
      </Block>
      <BlockFooter>
        Kostra appky – funkcie pribúdajú postupne podľa SPEC.md.
        <br />
        Verzia {__APP_VERSION__} ({__APP_COMMIT__})
      </BlockFooter>
    </Page>
  )
}
