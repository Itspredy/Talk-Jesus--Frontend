# Archived onboarding screen 17: membership preview

This is the native membership screen removed from the active onboarding while a RevenueCat paywall is planned. It preserves the original JSX and informational actions from commit `89e3d54` and later onboarding fixes through `HEAD` at archive time. It is documentation, not an Expo Router route.

The screen used `jesus-avatar-01-golden.png`, the existing `PaperCard`, `Heading`, `Copy`, and `Primary`/`TextAction` components. The saved draft held a `monthly` or `yearly` selection. Prices were placeholders and purchases were disabled.

## Original screen body

```tsx
      case 15:
        return (
          <>
            <Image
              source={art.avatar}
              style={{
                width: 98,
                height: 98,
                borderRadius: 49,
                borderWidth: 2,
                borderColor: "#d7a653",
                alignSelf: "center",
                marginVertical: 15,
              }}
            />
            <Heading
              tag="Membership preview"
              title={
                name
                  ? `${name}, make space for daily reflection.`
                  : "Make space for daily reflection."
              }
              copy="A starting path inspired by your answers."
              centered
            />
            <PaperCard>
              <Copy style={{ fontFamily: fonts.semibold, fontSize: 13 }}>
                {plan.goal}
              </Copy>
              <Copy style={{ fontSize: 12, marginTop: 6 }}>
                {plan.style} · {plan.rhythm} rhythm
              </Copy>
            </PaperCard>
            <Copy
              style={{
                fontSize: 10,
                color: muted,
                textAlign: "center",
                marginTop: 14,
              }}
            >
              Paid benefits are still to be confirmed.
            </Copy>
            <View style={{ flexDirection: "row", gap: 10, marginTop: 20 }}>
              {(["monthly", "yearly"] as const).map((value) => (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: draft.membership === value }}
                  onPress={() => save((d) => ({ ...d, membership: value }))}
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor:
                      draft.membership === value ? colors.blueDark : "#d9cab6",
                    backgroundColor:
                      draft.membership === value ? "#eaf4fc" : colors.cream,
                    borderRadius: 13,
                    padding: 15,
                  }}
                >
                  <Copy style={{ textTransform: "capitalize", fontSize: 12 }}>
                    {value}
                  </Copy>
                  <Copy style={{ fontSize: 10, color: muted }}>
                    Price pending
                  </Copy>
                </Pressable>
              ))}
            </View>
            <Copy
              style={{
                fontSize: 10,
                color: muted,
                textAlign: "center",
                marginTop: 15,
              }}
            >
              Payments and subscriptions are not connected yet.
            </Copy>
          </>
        );
```

## Original footer

```tsx
        {draft.step === 15 ? (
          <>
            <Primary
              label="Subscription coming soon"
              disabled
              onPress={() => {}}
            />
            <TextAction
              label="Continue to the app →"
              onPress={() => {
                void finish();
              }}
            />
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                gap: 13,
              }}
            >
              {(["restore", "terms", "privacy"] as const).map((kind) => (
                <TextAction
                  key={kind}
                  label={
                    kind === "restore"
                      ? "Restore purchases"
                      : kind === "terms"
                        ? "Terms"
                        : "Privacy"
                  }
                  onPress={() => info(kind)}
                />
              ))}
            </View>
            <TextAction
              label="Save my starting path"
              onPress={() => {
                void exportPath();
              }}
            />
            <TextAction label="Start again" onPress={restart} />
          </>
```

## Original informational actions

```tsx
  function info(kind: "restore" | "terms" | "privacy") {
    setModal(
      {
        restore: {
          title: "Restore purchases",
          body: "There are no purchases to restore yet. Subscription billing has not been connected.",
        },
        terms: {
          title: "Terms",
          body: "Membership pricing, billing terms, cancellation details, and the final Terms of Use will be available before purchases are enabled.",
        },
        privacy: {
          title: "Your privacy",
          body: "Your onboarding answers and conversations are saved on this device. Start again clears onboarding answers. When you send a chat message, the message and relevant recent context go to the configured AI backend to generate a reply. No reminder is scheduled from your preferred prayer time.",
        },
      }[kind],
    );
  }

```

The `Save my starting path` action used the existing `exportPath()` helper, and `Start again` used `restart()`. Those actions move to the plan screen when this paywall screen is removed. The current onboarding completes from screen 16 into Home without a subscription.