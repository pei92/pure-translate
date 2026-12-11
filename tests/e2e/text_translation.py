"""Exercise the popup link, Azure configuration and language swapping with a loopback service."""
import json
import sys
from urllib.parse import parse_qs, urlsplit

from local_browser import local_browser
from run_e2e import Model


class Translator(Model):
    queries = []

    def do_POST(self):
        assert self.headers["Ocp-Apim-Subscription-Key"] == "test-key"
        assert self.headers["Ocp-Apim-Subscription-Region"] == "eastasia"
        assert self.path.startswith("/translate?")
        self.queries.append(parse_qs(urlsplit(self.path).query))
        items = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps([{"translations": [{"text": "Translated " + item["Text"]}]} for item in items]).encode())


def check(env):
    env.settings(uiLanguage="en")
    options = env.options
    options.get_by_text("Providers & models", exact=True).first.click()
    options.locator("#addProvider").click()
    options.locator("#newProviderKind").select_option("azure")
    options.locator("#newProviderName").fill("Test Azure")
    options.locator("#newProviderUrl").fill(f"http://127.0.0.1:{env.model}")
    options.locator("#newProviderKey").fill("test-key")
    options.get_by_placeholder("eastasia").fill("eastasia")
    options.locator("#createProvider").click()
    options.wait_for_function("""async () => (await chrome.storage.local.get('settings')).settings.providers.some(p => p.kind === 'azure')""")
    provider = next(p for p in env.stored("providers") if p["kind"] == "azure")
    azure = "provider:" + provider["id"]
    options.locator("#nav-general").click()
    options.locator("#inputEngine").select_option(azure)

    popup = env.context.new_page()
    popup.goto(f"chrome-extension://{env.ext_id}/popup.html")
    with env.context.expect_page() as opened:
        popup.get_by_role("link", name="Text translation").click()
    text = opened.value
    text.locator("#sourceLang").select_option("en")
    text.locator("#source").fill("First sentence")
    text.get_by_role("button", name="Translate", exact=True).click()
    text.get_by_text("Translated First sentence", exact=True).wait_for()
    assert Translator.queries[-1]["from"] == ["en"]
    text.get_by_role("button", name="Swap languages").click()
    assert text.locator("#sourceLang").input_value() == "zh-CN"
    assert text.get_by_role("combobox", name="Target language").input_value() == "en"
    assert text.locator("#source").input_value() == "Translated First sentence"
    text.locator("#source").fill("第二句")
    text.get_by_role("button", name="Translate", exact=True).click()
    text.get_by_text("Translated 第二句", exact=True).wait_for()
    assert Translator.queries[-1]["from"] == ["zh-Hans"] and Translator.queries[-1]["to"] == ["en"]

    print("Azure setup, text translation and language swapping passed")


if __name__ == "__main__":
    with local_browser(sys.argv[1] if len(sys.argv) > 1 else ".output/chrome-mv3", Translator) as env:
        check(env)
