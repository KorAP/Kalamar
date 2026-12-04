use Mojo::Base -strict;
use Test::More;
use Test::Mojo;

# Test the documentation

my $t = Test::Mojo->new('Kalamar' => {
  Kalamar => {
    proxy_prefix => '/test'
  }
});

# Get API version from app config (set in Kalamar.pm startup)
my $api_version = $t->app->config('Kalamar')->{api_version};


# Bug 2021-06-11
$t->get_ok('/doc/ql/wildcards?cat=1')
  ->status_is(404) # ! Should be 404!
  ;

$t->get_ok('/doc/ql/')
  ->status_is(200)
  ->text_is('title','KorAP: Query Languages')
  ;

$t->get_ok('/doc/ql')
  ->status_is(200)
  ->text_is('title','KorAP: Query Languages')
  ;

# Embedding
$t->get_ok('/doc/ql/poliqarp-plus')
  ->status_is(200)
  ->text_like('title', qr/poliqarp/i)
  ->element_exists('aside.active')
  ->element_exists_not('aside.settings')
  ->element_exists('main.tutorial.shifted')
  ->element_exists('header.shifted')
  ->element_exists('footer.shifted')
  ->element_exists('aside nav')
  ->text_is('h1 span', 'KorAP: Poliqarp+')
  ->element_exists('li.folded.active')
  ->text_is('li.folded.active a', 'Poliqarp+');

$t->get_ok('/doc/ql/poliqarp-plus?embedded=true')
  ->status_is(200)
  ->text_like('title', qr/poliqarp/i)
  ->element_exists('aside.active')
  ->element_exists('main.tutorial.shifted')
  ->element_exists_not('header')
  ->element_exists('li.folded.active')
  ->text_is('li.folded.active a', 'Poliqarp+');

# Languages
$t->get_ok('/' => { 'Accept-Language' => 'de-DE, en-US, en' })
  ->status_is(200)
  ->text_is("title", "KorAP - Korpusanalyseplattform der nächsten Generation");

$t->get_ok('/' => { 'Accept-Language' => 'en-US, en, de-DE' })
  ->status_is(200)
  ->text_is("title", "KorAP - Corpus Analysis Platform");

$t->get_ok('/doc/ql/' => { 'Accept-Language' => 'de-DE, en-US, en' })
  ->status_is(200)
  ->text_is('title','KorAP: Anfragesprachen')
  ->text_is('#examples > h3','Beispielanfragen')
  ;

$t->get_ok('/doc/ql' => { 'Accept-Language' => 'de-DE, en-US, en' })
  ->status_is(200)
  ->text_is('title','KorAP: Anfragesprachen')
  ;

# Pages
$t->get_ok('/doc/ql/poliqarp-plus' => { 'Accept-Language' => 'en-US, en, de-DE' })
  ->status_is(200)
  ->text_is("title", "KorAP: Poliqarp+")
  ->text_is('main section > h3', 'Simple Segments')
  ->attr_is('#dependency-relations pre.query.tutorial', 'data-query', 'dependency(spacy/d=oa: Sinn, {[tt/l=machen | tt/l=ergeben]})')
  ->text_like('#dependency-relations h4 + p', qr/in the results view; they are not needed for the search itself here/)
  ->element_exists('#dependency-relations a[href*="tiger_introduction.pdf#page=15"]')
  ->element_exists('#dependency-relations a[href*="RKorAPClient#interactive-time-series-plots-using-highcharter"]')
  ->attr_is('#dependency-relations abbr', 'title', 'Accusative object (direct object)');

$t->get_ok('/doc/ql/poliqarp-plus' => { 'Accept-Language' => 'de-DE, en-US, en' })
  ->status_is(200)
  ->text_is("title", "KorAP: Poliqarp+")
  ->text_is('main section > h3', 'Einfache Segmente')
  ->attr_is('#dependency-relations pre.query.tutorial', 'data-query', 'dependency(spacy/d=oa: Sinn, {[tt/l=machen | tt/l=ergeben]})')
  ->text_like('#dependency-relations h4 + p', qr/in der Ergebnisansicht; .*hier nicht erforderlich/)
  ->element_exists('#dependency-relations a[href*="tiger_introduction.pdf#page=15"]')
  ->element_exists('#dependency-relations a[href*="RKorAPClient#interactive-time-series-plots-using-highcharter"]')
  ->attr_is('#dependency-relations abbr', 'title', 'Akkusativobjekt (direktes Objekt)');

my $chained_dependency_query = join "\n",
  'tok=/(mit|damit)/ & tok="fein" & tt/l="sein"',
  '& #1 ->spacy/d[func="mo"] #2',
  '& #2 ->spacy/d[func="pd"] #3';
my $chained_dependency_example = '#chained-dependencies + p + pre.query.tutorial';

$t->get_ok('/doc/ql/annis' => { 'Accept-Language' => 'en-US, en, de-DE' })
  ->status_is(200)
  ->text_is("title", "KorAP: ANNIS QL")
  ->attr_is($chained_dependency_example, 'data-query', $chained_dependency_query)
  ->attr_is($chained_dependency_example, 'data-query-language', 'annis')
  ->attr_is($chained_dependency_example, 'data-query-cutoff', '1');

$t->get_ok('/doc/ql/annis' => { 'Accept-Language' => 'de-DE, en-US, en' })
  ->status_is(200)
  ->attr_is($chained_dependency_example, 'data-query', $chained_dependency_query)
  ->attr_is($chained_dependency_example, 'data-query-language', 'annis')
  ->attr_is($chained_dependency_example, 'data-query-cutoff', '1');

# Check corpus examples
$t->get_ok('/doc/ql/poliqarp-plus')
  ->status_is(200)
  ->text_is('#segments pre.query.tutorial:nth-of-type(1) code', 'Baum');

# Check data
$t->get_ok('/doc/data/annotation' => { 'Accept-Language' => 'en-US, en, de-DE' })
  ->status_is(200)
  ->text_is('#page-top', 'KorAP: Annotations');
$t->get_ok('/doc/data/annotation' => { 'Accept-Language' => 'de-DE, en-US, en' })
  ->status_is(200)
  ->text_is('#page-top', 'KorAP: Annotationen');

# Path-traversal attempt via Accept-Language header
$t->get_ok('/doc/ql' => { 'Accept-Language' => '../../etc/passwd, en' })
  ->status_is(200)
  ->text_is('title', 'KorAP: Query Languages')
  ;

# Null-byte injection attempt
$t->get_ok('/doc/ql' => { 'Accept-Language' => "de\x00malicious, en" })
  ->status_is(200)
  ;

# Overly long locale
$t->get_ok('/doc/ql' => { 'Accept-Language' => 'abcdefghijklmnop, en' })
  ->status_is(200)
  ->text_is('title', 'KorAP: Query Languages')
  ;

# Locale with special/shell characters
$t->get_ok('/doc/ql' => { 'Accept-Language' => 'de;rm -rf /, en' })
  ->status_is(200)
  ;

# Locale with slashes (directory traversal)
$t->get_ok('/doc/ql' => { 'Accept-Language' => 'de/../../../etc, en' })
  ->status_is(200)
  ;

# Construct an Accept-Language header with far more than 6 non-English locales.
my @many_locales = map { "xx-" . sprintf("%02d", $_) } (1..50);
my $huge_header = join(', ', @many_locales, 'en');

$t->get_ok('/doc/ql' => { 'Accept-Language' => $huge_header })
  ->status_is(200)
  ->text_is('title', 'KorAP: Query Languages')
  ;

my $app = $t->app;

$app->plugin(
  'Localize' => {
    dict => {
      Q => {
        newexample => {
          poliqarp => {
            simple => '** Beispiel'
          }
        }
      }
    }
  }
);

# Set other example query
$app->config('Kalamar')->{examplecorpus} = 'newexample';

is($app->loc('Q_poliqarp_simple'), '** Beispiel');

# Check corpus examples
$t->get_ok('/doc/ql/poliqarp-plus')
  ->status_is(200)
  ->text_is('#segments pre.query.tutorial:nth-of-type(1) code', 'Beispiel')
  ->text_is('#segments pre.query.tutorial:nth-of-type(1) span', '*');

# Check API endpoint
$t->get_ok('/doc/api' => { 'X-Forwarded-Host' => 'korap.ids-mannheim.de' })
  ->status_is(200)
  ->text_is('#api-service-uri', 'https://korap.ids-mannheim.de/test/api/v' . $api_version . '/');

# Set openapi path
$app->config('Kalamar')->{openapi} = '/api/v' . $api_version . '/openapi/';

# Check openapi endpoint
$t->get_ok('/doc/api' => { 'X-Forwarded-Host' => 'korap.ids-mannheim.de' })
  ->status_is(200)
  ->element_exists('#openapi > a[href="https://korap.ids-mannheim.de/api/v' . $api_version . '/openapi/"]');

# Languages of dev pages
for my $lang ('de-DE, en-US, en', 'en-US, en, de-DE') {
  $t->get_ok('/doc/development' => { 'Accept-Language' => $lang })
    ->status_is(200)
    ->element_exists('h3 + dl > dd:nth-of-type(2) a[href="https://perso.ids-mannheim.de/seiten/tran.html"]')
    ->element_exists('h3 + dl > dd:nth-of-type(4) a[href="https://pub.ids-mannheim.de/autoren/ids/harders.html"]');
  my @team = map { my $s = $_->all_text; $s =~ s/\s+/ /g; $s =~ s/^ | $//g; $s }
    @{$t->tx->res->dom->find('h3 + dl > dd')};
  is_deeply(\@team, [
    'Marc Kupietz',
    'Franck Bodmer, Nils Diewald, Eliza Margaretha, Uyen-Nhu Tran, Helge Stallkamp, Rameela Yaddehige',
    'Susanne Feix',
    "Piotr Ba\x{144}ski, Joachim Bingel, Elena Frick, Michael Hanl, Peter Harders, Carsten Schnober",
    "Cyril Belica, Piotr P\x{119}zik, Oliver Schonefeld"
  ], "Team list ($lang)");
  $t->get_ok('/doc/faq' => { 'Accept-Language' => $lang })
    ->status_is(200)
    ->content_unlike(qr/alpha[- ]phase/i)
    ->content_like(qr/Ressourcenlimit|resource limit/);
  $t->get_ok('/doc/development/koral' => { 'Accept-Language' => $lang })
    ->status_is(200)
    ->element_exists('a[href*="/doc/ql/cqp"]')
    ->element_exists('a[href*="/doc/ql/fcsql"]');
}

$t->get_ok('/doc/development/kalamar')
  ->status_is(200)
  ->text_is("title", "KorAP: Kalamar")
  ->element_exists('a[href="https://www.mojolicious.org/"]')
  ->content_like(qr!Main developer!);

$t->get_ok('/doc/development/kalamar' => { 'Accept-Language' => 'de-DE, en-US, en' })
  ->status_is(200)
  ->text_is("title", "KorAP: Kalamar")
  ->element_exists('a[href="https://www.mojolicious.org/"]')
  ->content_like(qr!Hauptentwickler!);


# Check mail_to_chiffre
like($t->app->mail_to_chiffre('korap@korap.example'),qr!rel="nofollow"!);
like($t->app->mail_to_chiffre('korap@korap.example'),qr!class="PArok"!);

done_testing();
