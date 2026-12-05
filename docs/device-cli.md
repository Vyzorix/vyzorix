# The on-device CLI

Inside a device's container, `vyzorix` is the front door to the phone's own APIs. This
page is the command index.

The same binary is also reachable under the raw API name (`android-bin <api>`), but the
human command is shorter and is what the CLI shows.

## How it behaves

```bash
vyzorix                 # who you are, and the commands you may run
vyzorix whoami          # identity, role, organization, expiry
vyzorix battery         # one call — JSON out, non-zero on failure
vyzorix camera --help   # a command's own help
```

- **Scoped.** Run it bare and it shows only the commands your session may call. The
  rest are dimmed, so you can see what exists and what is out of scope.
- **JSON out.** Every command prints JSON and exits non-zero on failure, so it works
  from a shell and from a script.
- **No shell.** Each command is an API call, not a shell wrapper.

## Commands

| Command | Subcommands | Wire API |
|:--|:--|:--|
| `bt` | `state`, `ctrl` | `bluetooth_state`, `bluetooth_control` |
| `wdbg` | `shell`, `set` | `wireless_debug`, `adb_shell`, `adb_shell_set` |
| `wifi` | `state`, `ctrl` | `wifi_state`, `wifi_control` |
| `nfc` | — | `nfc_state` |
| `vpn` | — | `vpn_state` |
| `airplane` | — | `airplane_mode` |
| `net` | `proxy`, `dns`, `ifaces` | `proxy_state`, `dns_servers`, `network`, `network_interfaces` |
| `usb` | `state`, `attach`, `detach`, `events`, `ctrl`, `claim`, `release`, `bulk`, `intr`, `desc`, `ctl` | `usb_state`, `usb_attach`, `usb_detach`, `usb_events`, `usb_control`, `usb_claim`, `usb_release`, `usb_bulk`, `usb_interrupt`, `usb_descriptors`, `usb_control_transfer` |
| `call` | `caps`, `ctrl` | `call_capability`, `call_control` |
| `sms` | `caps`, `read`, `received` | `sms_capability`, `sms_read`, `sms_received` |
| `phone` | `detailed` | `phone_state`, `phone_state_detailed` |
| `admin` | `owner`, `caps`, `action`, `request` | `device_owner`, `device_owner_capabilities`, `device_admin_action`, `device_admin_request` |
| `device` | `certs` | `device_credentials`, `device_info` |
| `apps` | `info`, `dump`, `default` | `installed_apps`, `package_info`, `packages_dump`, `default_apps` |
| `ops` | — | `app_ops` |
| `storage` | `app`, `volumes`, `all`, `external` | `app_storage`, `storage`, `storage_volumes`, `storage_all_files`, `external_storage` |
| `esc` | — | `escalation_recon` |
| `mounts` | — | `mount_points` |
| `fds` | — | `file_descriptors` |
| `display` | `screen`, `timeout`, `brightness`, `rotation`, `font` | `display_info`, `screen_state`, `screen_timeout`, `brightness`, `rotation_state`, `font_scale` |
| `input` | `ime` | `input_devices`, `input_method` |
| `battery` | `history` | `battery`, `battery_history` |
| `wboot` | — | `container_status` |
| `wruntime` | `set` | `container_runtime`, `container_runtime_set` |
| `cpu` | — | `cpu_info` |
| `mem` | — | `memory_info` |
| `load` | — | `load_average` |
| `kernel` | — | `kernel_info` |
| `build` | — | `build_fingerprint` |
| `sysui` | — | `systemui_state` |
| `props` | — | `system_properties` |
| `procs` | — | `process_list` |
| `power` | — | `power_save` |
| `thermal` | — | `thermal` |
| `clock` | — | `time_info` |
| `lang` | — | `locale_info` |
| `restrict` | — | `user_restrictions` |
| `security` | — | `security_patch` |
| `sensor` | — | `sensor_list` |
| `camera` | — | `camera_list` |
| `a11y` | — | `accessibility` |
| `dev` | — | `developer_options` |
| `clipboard` | — | `clipboard_state` |
| `dnd` | — | `do_not_disturb` |
| `haptics` | — | `haptic_settings` |
| `notifications` | — | `notification_policy` |
| `location` | — | `location` |
| `audio` | — | `audio_state` |
| `wallpaper` | — | `wallpaper` |
| `logcat` | — | `logcat` |
| `session` | — | `session` |

## Examples

```bash
# Bluetooth and Wi-Fi
vyzorix bt state
vyzorix wifi ctrl on=true

# Battery and thermal
vyzorix battery
vyzorix battery history
vyzorix thermal

# Apps and storage
vyzorix apps
vyzorix apps info com.example.app
vyzorix storage
vyzorix storage volumes

# Container runtime (Docker is installed on demand; it needs runsc)
vyzorix wruntime set runtime=runsc docker=true
vyzorix wruntime
vyzorix wboot

# USB host
vyzorix usb state
vyzorix usb attach <name>
vyzorix usb ctrl ...

# Wireless debugging (tier 2)
vyzorix wdbg set enabled=true code=123456
vyzorix wdbg shell
```

## Wireless debugging

The second tier is the device's own `adb shell`, reached over Wireless debugging. It is
not root: it runs as uid 2000.

1. On the phone, enable **Developer options** and **Wireless debugging**.
2. Open **Pair device with pairing code** and read the six-digit code.
3. Pair, then poll:

```bash
vyzorix wdbg set enabled=true code=123456
vyzorix wdbg shell      # read-only: is it on, and what is provisioning doing
```

If mDNS cannot find the phone, add `host=<ip>` to the `set` command. Turn it off with
`vyzorix wdbg set enabled=false`; the pairing key is kept, so a later re-enable needs no
code. Once ready, shell-level commands run through the device shell instead of the app's
own shell.

## Related

- [Using a device](android-usage.md) — the terminal, apps, Docker and USB in context.
- [The Debian container](container.md) — where these commands run.
- [API access from any machine](api-access.md) — reaching the device without a browser.
