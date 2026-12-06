import { Block, Button, Link, Navbar, NavRight, Page } from 'framework7-react'

export default function TrainingPage() {
  return (
    <Page>
      <Navbar title="Tréning" large transparent>
        <NavRight>
          <Link href="/settings/" iconF7="gear_alt" iconOnly aria-label="Nastavenia" />
        </NavRight>
      </Navbar>
      <Block>
        <Button large fill round disabled>
          Začať tréning
        </Button>
      </Block>
    </Page>
  )
}
