#include <iostream>
#include <string>
using namespace std;

int main()
{
    int n;
    cout << "N = ";cin >>n;
    string a[10000];
    cin.ignore();
    for (int i = 0; i < n;i++)
    {
    	cout << "Ten ngon ngu lap trinh thu " << i+1 << ": ";
        getline(cin, a[i]);

	}
	string sonhonhat = a[0];
	for (int i = 0; i < n;i++)
    {
    	if(a[i].size() <= sonhonhat.size())
		sonhonhat = a[i];
	}
	cout << "Ngon ngu ngan nhat cuoi cung la: " << sonhonhat;
    return 0;
}

